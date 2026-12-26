"use server";

import { z } from "zod";
import type { PaymentStatus } from "@/constants/domain";
import {
  authFetch,
  requireRole,
  rethrowIfRedirect,
} from "@/lib/auth/session";
import { clientEnv } from "@/lib/env";
import {
  adminDashboardSchema,
  adminOrderSchema,
  adminPaymentSchema,
  buyerDashboardSchema,
  paginationMetaSchema,
  publicCreatorSchema,
  publicSellerProfileResponseSchema,
  sellerDashboardSchema,
  sellerSaleItemSchema,
  type AdminDashboardData,
  type AdminOrder,
  type AdminPayment,
  type BuyerDashboardData,
  type PaginationMeta,
  type PublicCreator,
  type PublicSellerProfileData,
  type SellerDashboardData,
  type SellerSaleItem,
} from "@/validations/analytics";

interface ApiEnvelope {
  success?: boolean;
  message?: string;
  data?: unknown;
  meta?: unknown;
}

type Result<T> =
  | { success: true; data: T }
  | { success: false; message: string };

type PagedResult<T> =
  | { success: true; data: T[]; meta: PaginationMeta }
  | { success: false; message: string };

export async function fetchBuyerDashboardAction(): Promise<
  Result<BuyerDashboardData>
> {
  await requireRole("BUYER");

  try {
    const response = await authFetch("/api/dashboards/buyer");
    const json = (await response.json()) as ApiEnvelope;

    if (!response.ok || !json.success) {
      return {
        success: false,
        message: json.message ?? "Could not load buyer analytics",
      };
    }

    const parsed = buyerDashboardSchema.safeParse(json.data);
    if (!parsed.success) {
      return { success: false, message: "Invalid buyer dashboard data" };
    }

    return { success: true, data: parsed.data };
  } catch (error: unknown) {
    rethrowIfRedirect(error);
    return { success: false, message: "Could not reach server" };
  }
}

export async function fetchSellerDashboardAction(): Promise<
  Result<SellerDashboardData>
> {
  await requireRole("SELLER");

  try {
    const response = await authFetch("/api/dashboards/seller");
    const json = (await response.json()) as ApiEnvelope;

    if (!response.ok || !json.success) {
      return {
        success: false,
        message: json.message ?? "Could not load seller analytics",
      };
    }

    const parsed = sellerDashboardSchema.safeParse(json.data);
    if (!parsed.success) {
      return { success: false, message: "Invalid dashboard data" };
    }

    return { success: true, data: parsed.data };
  } catch (error: unknown) {
    rethrowIfRedirect(error);
    return { success: false, message: "Could not reach server" };
  }
}

export async function fetchAdminDashboardAction(): Promise<
  Result<AdminDashboardData>
> {
  await requireRole("ADMIN");

  try {
    const response = await authFetch("/api/dashboards/admin");
    const json = (await response.json()) as ApiEnvelope;

    if (!response.ok || !json.success) {
      return {
        success: false,
        message: json.message ?? "Could not load admin analytics",
      };
    }

    const parsed = adminDashboardSchema.safeParse(json.data);
    if (!parsed.success) {
      return { success: false, message: "Invalid dashboard data" };
    }

    return { success: true, data: parsed.data };
  } catch (error: unknown) {
    rethrowIfRedirect(error);
    return { success: false, message: "Could not reach server" };
  }
}

export async function fetchSellerSalesAction(
  page = 1,
  limit = 20
): Promise<PagedResult<SellerSaleItem>> {
  await requireRole("SELLER");

  try {
    const response = await authFetch(
      `/api/orders/seller?page=${page}&limit=${limit}`
    );
    const json = (await response.json()) as ApiEnvelope;

    if (!response.ok || !json.success) {
      return {
        success: false,
        message: json.message ?? "Could not load sales",
      };
    }

    const parsedData = z.array(sellerSaleItemSchema).safeParse(json.data);
    const parsedMeta = paginationMetaSchema.safeParse(json.meta);
    if (!parsedData.success || !parsedMeta.success) {
      return { success: false, message: "Invalid sales response" };
    }

    return { success: true, data: parsedData.data, meta: parsedMeta.data };
  } catch (error: unknown) {
    rethrowIfRedirect(error);
    return { success: false, message: "Could not reach server" };
  }
}

export async function fetchAdminOrdersAction(input?: {
  page?: number;
  limit?: number;
  status?: PaymentStatus;
  search?: string;
}): Promise<PagedResult<AdminOrder>> {
  await requireRole("ADMIN");

  const params = new URLSearchParams({
    page: String(input?.page ?? 1),
    limit: String(input?.limit ?? 20),
  });
  if (input?.status) params.set("status", input.status);
  if (input?.search?.trim()) params.set("search", input.search.trim());

  try {
    const response = await authFetch(`/api/orders/admin?${params.toString()}`);
    const json = (await response.json()) as ApiEnvelope;

    if (!response.ok || !json.success) {
      return {
        success: false,
        message: json.message ?? "Could not load orders",
      };
    }

    const parsedData = z.array(adminOrderSchema).safeParse(json.data);
    const parsedMeta = paginationMetaSchema.safeParse(json.meta);
    if (!parsedData.success || !parsedMeta.success) {
      return { success: false, message: "Invalid orders response" };
    }

    return { success: true, data: parsedData.data, meta: parsedMeta.data };
  } catch (error: unknown) {
    rethrowIfRedirect(error);
    return { success: false, message: "Could not reach server" };
  }
}

export async function fetchPublicCreatorsAction(
  limit = 6
): Promise<PublicCreator[]> {
  try {
    const response = await fetch(
      `${clientEnv.NEXT_PUBLIC_API_URL}/api/users/creators?limit=${limit}`,
      { cache: "no-store", signal: AbortSignal.timeout(15000) }
    );
    if (!response.ok) return [];

    const json = (await response.json()) as ApiEnvelope;
    const parsed = z.array(publicCreatorSchema).safeParse(json.data);
    return parsed.success ? parsed.data : [];
  } catch {
    return [];
  }
}

export async function fetchPublicSellerAction(
  sellerId: string
): Promise<PublicSellerProfileData | null> {
  try {
    const response = await fetch(
      `${clientEnv.NEXT_PUBLIC_API_URL}/api/users/sellers/${encodeURIComponent(sellerId)}`,
      { cache: "no-store", signal: AbortSignal.timeout(15000) }
    );
    if (!response.ok) return null;

    const json = (await response.json()) as ApiEnvelope;
    if (!json.success) return null;

    const parsed = publicSellerProfileResponseSchema.safeParse(json.data);
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

export async function fetchAdminPaymentsAction(input?: {
  page?: number;
  limit?: number;
  status?: PaymentStatus;
  stripeSessionId?: string;
}): Promise<PagedResult<AdminPayment>> {
  await requireRole("ADMIN");

  const params = new URLSearchParams({
    page: String(input?.page ?? 1),
    limit: String(input?.limit ?? 50),
  });
  if (input?.status) params.set("status", input.status);
  if (input?.stripeSessionId?.trim()) {
    params.set("stripeSessionId", input.stripeSessionId.trim());
  }

  try {
    const response = await authFetch(`/api/payments?${params.toString()}`);
    const json = (await response.json()) as ApiEnvelope;

    if (!response.ok || !json.success) {
      return {
        success: false,
        message: json.message ?? "Could not load payments",
      };
    }

    const parsedData = z.array(adminPaymentSchema).safeParse(json.data);
    const parsedMeta = paginationMetaSchema.safeParse(json.meta);
    if (!parsedData.success || !parsedMeta.success) {
      return { success: false, message: "Invalid payments response" };
    }

    return { success: true, data: parsedData.data, meta: parsedMeta.data };
  } catch (error: unknown) {
    rethrowIfRedirect(error);
    return { success: false, message: "Could not reach server" };
  }
}