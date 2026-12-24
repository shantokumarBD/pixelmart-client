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
import { publicSellerProductSchema } from "@/validations/analytics";

const compareProductSchema = publicSellerProductSchema.extend({
  tags: z.array(z.string()).default([]),
  fileSizeBytes: z.number().int().nonnegative().optional(),
});

const wishlistResponseSchema = z.object({
  products: z.array(compareProductSchema),
  wishlistIds: z.array(z.string()),
});

const wishlistMutationSchema = z.object({
  wishlist: z.array(z.string()),
});

export type CompareProduct = z.infer<typeof compareProductSchema>;

interface ApiEnvelope {
  success?: boolean;
  message?: string;
  data?: unknown;
}

export async function fetchMyWishlistAction(): Promise<
  | { success: true; products: CompareProduct[]; wishlistIds: string[] }
  | { success: false; message: string }
> {
  await requireRole("BUYER");

  try {
    const response = await authFetch("/api/users/me/wishlist");
    const json = (await response.json()) as ApiEnvelope;

    if (!response.ok || !json.success) {
      return {
        success: false,
        message: json.message ?? "Could not load wishlist",
      };
    }

    const parsed = wishlistResponseSchema.safeParse(json.data);
    if (!parsed.success) {
      return { success: false, message: "Invalid wishlist response" };
    }

    return {
      success: true,
      products: parsed.data.products,
      wishlistIds: parsed.data.wishlistIds,
    };
  } catch (error: unknown) {
    rethrowIfRedirect(error);
    return { success: false, message: "Could not reach server" };
  }
}

export async function toggleWishlistAction(
  productId: string,
  currentlySaved: boolean
): Promise<
  | { success: true; message: string; wishlist: string[] }
  | { success: false; message: string }
> {
  await requireRole("BUYER");

  try {
    const response = await authFetch(
      `/api/users/me/wishlist/${encodeURIComponent(productId)}`,
      { method: currentlySaved ? "DELETE" : "POST" }
    );
    const json = (await response.json()) as ApiEnvelope;

    if (!response.ok || !json.success) {
      return {
        success: false,
        message: json.message ?? "Could not update wishlist",
      };
    }

    const parsed = wishlistMutationSchema.safeParse(json.data);
    if (!parsed.success) {
      return { success: false, message: "Invalid wishlist response" };
    }

    revalidatePath(ROUTES.buyerWishlist);
    return {
      success: true,
      message:
        json.message ??
        (currentlySaved ? "Removed from wishlist" : "Added to wishlist"),
      wishlist: parsed.data.wishlist,
    };
  } catch (error: unknown) {
    rethrowIfRedirect(error);
    return { success: false, message: "Could not reach server" };
  }
}

export async function fetchCompareProductsAction(ids: string[]): Promise<
  | { success: true; products: CompareProduct[] }
  | { success: false; message: string }
> {
  const cleaned = Array.from(
    new Set(ids.map((id) => id.trim()).filter(Boolean))
  ).slice(0, 3);

  if (cleaned.length === 0) {
    return { success: true, products: [] };
  }

  try {
    const response = await fetch(
      `${clientEnv.NEXT_PUBLIC_API_URL}/api/products/compare?ids=${encodeURIComponent(
        cleaned.join(",")
      )}`,
      { cache: "no-store", signal: AbortSignal.timeout(15000) }
    );

    const json = (await response.json()) as ApiEnvelope;

    if (!response.ok || !json.success) {
      return {
        success: false,
        message: json.message ?? "Could not load comparison products",
      };
    }

    const parsed = z.array(compareProductSchema).safeParse(json.data);
    if (!parsed.success) {
      return { success: false, message: "Invalid comparison data received" };
    }

    return { success: true, products: parsed.data };
  } catch {
    return { success: false, message: "Could not reach server" };
  }
}

export async function searchCompareCandidatesAction(
  rawSearch: string
): Promise<CompareProduct[]> {
  const search = rawSearch.trim();
  const params = new URLSearchParams({ limit: "8", sort: "popular" });
  if (search) {
    params.set("search", search);
  }

  try {
    const response = await fetch(
      `${clientEnv.NEXT_PUBLIC_API_URL}/api/products?${params.toString()}`,
      { cache: "no-store", signal: AbortSignal.timeout(15000) }
    );

    if (!response.ok) return [];
    const json = (await response.json()) as ApiEnvelope;
    const parsed = z.array(compareProductSchema).safeParse(json.data);
    return parsed.success ? parsed.data : [];
  } catch {
    return [];
  }
}