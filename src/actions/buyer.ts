"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { PAYMENT_STATUSES, ROUTES, type PaymentStatus } from "@/constants/domain";
import {
  authFetch,
  getApiToken,
  getSessionWithRetry,
  requireRole,
  rethrowIfRedirect,
} from "@/lib/auth/session";
import { clientEnv } from "@/lib/env";
import {
  myOrderSchema,
  ordersMetaSchema,
  productUpdateNotificationSchema,
  recentDownloadSchema,
  signedDownloadResponseSchema,
  type MyOrder,
  type OrdersMeta,
  type ProductUpdateNotification,
  type RecentDownload,
  type SignedDownloadResponse,
} from "@/validations/order";

interface ApiEnvelope {
  success?: boolean;
  message?: string;
  code?: string;
  data?: unknown;
  meta?: unknown;
}

const fetchOrdersInputSchema = z.object({
  page: z.number().int().min(1).default(1),
  limit: z.number().int().min(1).max(50).default(12),
  status: z.enum(PAYMENT_STATUSES).optional(),
});

const downloadIdsSchema = z.object({
  orderId: z.string().trim().min(1, "Order ID is required"),
  productId: z.string().trim().min(1, "Product ID is required"),
});

export type FetchMyOrdersResult =
  | { success: true; data: MyOrder[]; meta: OrdersMeta }
  | { success: false; message: string };

export type FetchRecentDownloadsResult =
  | { success: true; data: RecentDownload[] }
  | { success: false; message: string };

export type SignedDownloadResult =
  | { success: true; data: SignedDownloadResponse }
  | { success: false; message: string };

export async function fetchMyOrdersAction(input?: {
  page?: number;
  limit?: number;
  status?: PaymentStatus;
}): Promise<FetchMyOrdersResult> {
  await requireRole("BUYER", "SELLER");

  const parsedInput = fetchOrdersInputSchema.safeParse(input ?? {});
  if (!parsedInput.success) {
    return {
      success: false,
      message: "Invalid order query parameters",
    };
  }

  const params = new URLSearchParams({
    page: String(parsedInput.data.page),
    limit: String(parsedInput.data.limit),
  });
  if (parsedInput.data.status) {
    params.set("status", parsedInput.data.status);
  }

  try {
    const response = await authFetch(`/api/orders/my?${params.toString()}`);
    const json = (await response.json()) as ApiEnvelope;

    if (!response.ok || !json.success) {
      return {
        success: false,
        message: json.message ?? "Could not load your orders",
      };
    }

    const parsedOrders = z.array(myOrderSchema).safeParse(json.data);
    const parsedMeta = ordersMetaSchema.safeParse(json.meta);

    if (!parsedOrders.success || !parsedMeta.success) {
      return {
        success: false,
        message: "Received invalid orders response from server",
      };
    }

    return {
      success: true,
      data: parsedOrders.data,
      meta: parsedMeta.data,
    };
  } catch (error: unknown) {
    rethrowIfRedirect(error);
    return {
      success: false,
      message: "Could not reach server. Please try again.",
    };
  }
}

export async function fetchRecentDownloadsAction(
  limit = 6
): Promise<FetchRecentDownloadsResult> {
  await requireRole("BUYER", "SELLER");

  const safeLimit = Math.min(Math.max(Math.trunc(limit), 1), 20);

  try {
    const response = await authFetch(`/api/downloads/recent?limit=${safeLimit}`);
    const json = (await response.json()) as ApiEnvelope;

    if (!response.ok || !json.success) {
      return {
        success: false,
        message: json.message ?? "Could not load recent downloads",
      };
    }

    const parsed = z.array(recentDownloadSchema).safeParse(json.data);
    if (!parsed.success) {
      return {
        success: false,
        message: "Received invalid recent downloads from server",
      };
    }

    return {
      success: true,
      data: parsed.data,
    };
  } catch (error: unknown) {
    rethrowIfRedirect(error);
    return {
      success: false,
      message: "Could not reach server. Please try again.",
    };
  }
}

export async function fetchBuyerProductUpdatesAction(): Promise<
  ProductUpdateNotification[]
> {
  await requireRole("BUYER", "SELLER");

  try {
    const response = await authFetch("/api/orders/updates");
    if (!response.ok) return [];

    const json = (await response.json()) as ApiEnvelope;
    if (!json.success) return [];

    const parsed = z
      .array(productUpdateNotificationSchema)
      .safeParse(json.data);

    return parsed.success ? parsed.data : [];
  } catch (error: unknown) {
    rethrowIfRedirect(error);
    return [];
  }
}

export async function requestSignedDownloadAction(
  orderId: string,
  productId: string
): Promise<SignedDownloadResult> {
  await requireRole("BUYER", "SELLER");

  const parsedIds = downloadIdsSchema.safeParse({ orderId, productId });
  if (!parsedIds.success) {
    return {
      success: false,
      message: parsedIds.error.issues[0]?.message ?? "Invalid download request",
    };
  }

  try {
    const response = await authFetch(
      `/api/downloads/${encodeURIComponent(parsedIds.data.orderId)}/${encodeURIComponent(parsedIds.data.productId)}`,
      { method: "POST" }
    );
    const json = (await response.json()) as ApiEnvelope;

    if (!response.ok || !json.success) {
      return {
        success: false,
        message: json.message ?? "Could not prepare secure download link",
      };
    }

    const parsed = signedDownloadResponseSchema.safeParse(json.data);
    if (!parsed.success) {
      return {
        success: false,
        message: "Received invalid download URL from server",
      };
    }

    revalidatePath(ROUTES.buyerDashboard);
    revalidatePath(ROUTES.buyerPurchases);

    return {
      success: true,
      data: parsed.data,
    };
  } catch (error: unknown) {
    rethrowIfRedirect(error);
    return {
      success: false,
      message: "Could not reach server. Please try again.",
    };
  }
}

export async function checkProductOwnedAction(
  productId: string
): Promise<string | null> {
  const safeProductId = productId.trim();
  if (!safeProductId) return null;

  try {
    const session = await getSessionWithRetry();
    if (
      !session?.user ||
      (session.user.role !== "BUYER" && session.user.role !== "SELLER")
    ) {
      return null;
    }

    const token = await getApiToken();
    if (!token) return null;

    const response = await fetch(
      `${clientEnv.NEXT_PUBLIC_API_URL}/api/orders/my?status=PAID&limit=50`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        cache: "no-store",
        signal: AbortSignal.timeout(15000),
      }
    );

    if (!response.ok) return null;

    const json = (await response.json()) as ApiEnvelope;
    if (!json.success) return null;

    const parsedOrders = z.array(myOrderSchema).safeParse(json.data);
    if (!parsedOrders.success) return null;

    const matchedOrder = parsedOrders.data.find((order) =>
      order.items.some((item) => item.productId === safeProductId)
    );

    return matchedOrder?._id ?? null;
  } catch {
    return null;
  }
}