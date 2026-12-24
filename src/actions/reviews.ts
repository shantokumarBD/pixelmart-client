"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { ROUTES } from "@/constants/domain";
import {
  authFetch,
  requireRole,
  rethrowIfRedirect,
} from "@/lib/auth/session";
import { clientEnv } from "@/lib/env";
import {
  adminReviewSchema,
  createReviewInputSchema,
  homeReviewSchema,
  moderateReviewInputSchema,
  myReviewSchema,
  publicReviewSchema,
  reviewMetaSchema,
  sellerReviewSchema,
  updateReviewInputSchema,
  type AdminReview,
  type HomeReview,
  type MyReview,
  type PublicReview,
  type ReviewMeta,
  type SellerReview,
} from "@/validations/review";

interface ApiEnvelope {
  success?: boolean;
  message?: string;
  data?: unknown;
  meta?: unknown;
}

type ActionResult<T> =
  | { success: true; message: string; data: T }
  | { success: false; message: string };

type PagedResult<T> =
  | { success: true; data: T[]; meta: ReviewMeta }
  | { success: false; message: string };

const EMPTY_META: ReviewMeta = {
  page: 1,
  limit: 12,
  total: 0,
  totalPages: 1,
};

export async function fetchHomeReviewsAction(
  limit = 6
): Promise<HomeReview[]> {
  try {
    const safeLimit = Math.min(Math.max(Math.trunc(limit), 4), 20);
    const response = await fetch(
      `${clientEnv.NEXT_PUBLIC_API_URL}/api/reviews/home?limit=${safeLimit}`,
      { cache: "no-store", signal: AbortSignal.timeout(15000) }
    );
    if (!response.ok) return [];

    const json = (await response.json()) as ApiEnvelope;
    const parsed = z.array(homeReviewSchema).safeParse(json.data);
    return parsed.success ? parsed.data : [];
  } catch {
    return [];
  }
}

export async function fetchProductReviewsAction(
  productId: string,
  page = 1,
  limit = 12
): Promise<PagedResult<PublicReview>> {
  try {
    const response = await fetch(
      `${clientEnv.NEXT_PUBLIC_API_URL}/api/reviews/product/${encodeURIComponent(productId)}?page=${page}&limit=${limit}`,
      { cache: "no-store", signal: AbortSignal.timeout(15000) }
    );
    const json = (await response.json()) as ApiEnvelope;

    if (!response.ok || !json.success) {
      return {
        success: false,
        message: json.message ?? "Could not load product reviews",
      };
    }

    const parsedData = z.array(publicReviewSchema).safeParse(json.data);
    const parsedMeta = reviewMetaSchema.safeParse(json.meta);

    if (!parsedData.success || !parsedMeta.success) {
      return { success: true, data: [], meta: EMPTY_META };
    }

    return { success: true, data: parsedData.data, meta: parsedMeta.data };
  } catch {
    return { success: false, message: "Could not reach server" };
  }
}

export async function fetchMyReviewsAction(
  page = 1,
  limit = 20
): Promise<PagedResult<MyReview>> {
  await requireRole("BUYER");

  try {
    const response = await authFetch(
      `/api/reviews/my?page=${page}&limit=${limit}`
    );
    const json = (await response.json()) as ApiEnvelope;

    if (!response.ok || !json.success) {
      return {
        success: false,
        message: json.message ?? "Could not load your reviews",
      };
    }

    const parsedData = z.array(myReviewSchema).safeParse(json.data);
    const parsedMeta = reviewMetaSchema.safeParse(json.meta);

    if (!parsedData.success || !parsedMeta.success) {
      return { success: false, message: "Invalid reviews response" };
    }

    return { success: true, data: parsedData.data, meta: parsedMeta.data };
  } catch (error: unknown) {
    rethrowIfRedirect(error);
    return { success: false, message: "Could not reach server" };
  }
}

export async function fetchSellerReviewsAction(input?: {
  productId?: string;
  rating?: number;
  page?: number;
  limit?: number;
}): Promise<PagedResult<SellerReview>> {
  await requireRole("SELLER");

  const params = new URLSearchParams({
    page: String(input?.page ?? 1),
    limit: String(input?.limit ?? 20),
  });
  if (input?.productId) params.set("productId", input.productId);
  if (input?.rating) params.set("rating", String(input.rating));

  try {
    const response = await authFetch(`/api/reviews/seller?${params.toString()}`);
    const json = (await response.json()) as ApiEnvelope;

    if (!response.ok || !json.success) {
      return {
        success: false,
        message: json.message ?? "Could not load seller reviews",
      };
    }

    const parsedData = z.array(sellerReviewSchema).safeParse(json.data);
    const parsedMeta = reviewMetaSchema.safeParse(json.meta);

    if (!parsedData.success || !parsedMeta.success) {
      return { success: false, message: "Invalid reviews response" };
    }

    return { success: true, data: parsedData.data, meta: parsedMeta.data };
  } catch (error: unknown) {
    rethrowIfRedirect(error);
    return { success: false, message: "Could not reach server" };
  }
}

export async function fetchAdminReviewsAction(input?: {
  isRemoved?: boolean;
  page?: number;
  limit?: number;
}): Promise<PagedResult<AdminReview>> {
  await requireRole("ADMIN");

  const params = new URLSearchParams({
    page: String(input?.page ?? 1),
    limit: String(input?.limit ?? 20),
  });
  if (typeof input?.isRemoved === "boolean") {
    params.set("isRemoved", String(input.isRemoved));
  }

  try {
    const response = await authFetch(`/api/reviews/admin?${params.toString()}`);
    const json = (await response.json()) as ApiEnvelope;

    if (!response.ok || !json.success) {
      return {
        success: false,
        message: json.message ?? "Could not load reviews",
      };
    }

    const parsedData = z.array(adminReviewSchema).safeParse(json.data);
    const parsedMeta = reviewMetaSchema.safeParse(json.meta);

    if (!parsedData.success || !parsedMeta.success) {
      return { success: false, message: "Invalid reviews response" };
    }

    return { success: true, data: parsedData.data, meta: parsedMeta.data };
  } catch (error: unknown) {
    rethrowIfRedirect(error);
    return { success: false, message: "Could not reach server" };
  }
}

export async function createReviewAction(input: {
  productId: string;
  rating: number;
  comment: string;
}): Promise<ActionResult<MyReview>> {
  await requireRole("BUYER");

  const parsed = createReviewInputSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      message: parsed.error.issues[0]?.message ?? "Please check your review",
    };
  }

  try {
    const response = await authFetch("/api/reviews", {
      method: "POST",
      body: JSON.stringify(parsed.data),
    });
    const json = (await response.json()) as ApiEnvelope;

    if (!response.ok || !json.success) {
      return {
        success: false,
        message: json.message ?? "Could not submit review",
      };
    }

    const parsedReview = myReviewSchema.safeParse(json.data);
    if (!parsedReview.success) {
      return { success: false, message: "Invalid review response from server" };
    }

    revalidatePath(ROUTES.buyerReviews);
    revalidatePath(ROUTES.home);
    return {
      success: true,
      message: json.message ?? "Review submitted",
      data: parsedReview.data,
    };
  } catch (error: unknown) {
    rethrowIfRedirect(error);
    return { success: false, message: "Could not reach server" };
  }
}

export async function updateReviewAction(
  reviewId: string,
  input: { rating: number; comment: string }
): Promise<ActionResult<MyReview>> {
  await requireRole("BUYER");

  const parsed = updateReviewInputSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      message: parsed.error.issues[0]?.message ?? "Please check your review",
    };
  }

  try {
    const response = await authFetch(
      `/api/reviews/${encodeURIComponent(reviewId)}`,
      {
        method: "PATCH",
        body: JSON.stringify(parsed.data),
      }
    );
    const json = (await response.json()) as ApiEnvelope;

    if (!response.ok || !json.success) {
      return {
        success: false,
        message: json.message ?? "Could not update review",
      };
    }

    const parsedReview = myReviewSchema.safeParse(json.data);
    if (!parsedReview.success) {
      return { success: false, message: "Invalid review response from server" };
    }

    revalidatePath(ROUTES.buyerReviews);
    revalidatePath(ROUTES.home);
    return {
      success: true,
      message: json.message ?? "Review updated",
      data: parsedReview.data,
    };
  } catch (error: unknown) {
    rethrowIfRedirect(error);
    return { success: false, message: "Could not reach server" };
  }
}

export async function deleteReviewAction(
  reviewId: string
): Promise<ActionResult<{ deletedId: string }>> {
  await requireRole("BUYER");

  try {
    const response = await authFetch(
      `/api/reviews/${encodeURIComponent(reviewId)}`,
      { method: "DELETE" }
    );
    const json = (await response.json()) as ApiEnvelope;

    if (!response.ok || !json.success) {
      return {
        success: false,
        message: json.message ?? "Could not delete review",
      };
    }

    revalidatePath(ROUTES.buyerReviews);
    revalidatePath(ROUTES.home);
    return {
      success: true,
      message: json.message ?? "Review deleted",
      data: { deletedId: reviewId },
    };
  } catch (error: unknown) {
    rethrowIfRedirect(error);
    return { success: false, message: "Could not reach server" };
  }
}

export async function moderateReviewAction(
  reviewId: string,
  moderationReason: string
): Promise<ActionResult<AdminReview>> {
  await requireRole("ADMIN");

  const parsed = moderateReviewInputSchema.safeParse({ moderationReason });
  if (!parsed.success) {
    return {
      success: false,
      message: parsed.error.issues[0]?.message ?? "Please provide a reason",
    };
  }

  try {
    const response = await authFetch(
      `/api/reviews/${encodeURIComponent(reviewId)}/moderate`,
      {
        method: "PATCH",
        body: JSON.stringify(parsed.data),
      }
    );
    const json = (await response.json()) as ApiEnvelope;

    if (!response.ok || !json.success) {
      return {
        success: false,
        message: json.message ?? "Could not remove review",
      };
    }

    const parsedReview = adminReviewSchema.safeParse(json.data);
    if (!parsedReview.success) {
      return { success: false, message: "Invalid moderation response" };
    }

    revalidatePath(ROUTES.adminReviews);
    revalidatePath(ROUTES.home);
    return {
      success: true,
      message: json.message ?? "Review removed",
      data: parsedReview.data,
    };
  } catch (error: unknown) {
    rethrowIfRedirect(error);
    return { success: false, message: "Could not reach server" };
  }
}