"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { ROUTES } from "@/constants/domain";
import {
  authFetch,
  requireRole,
  rethrowIfRedirect,
} from "@/lib/auth/session";

export interface PromoCouponItem {
  code: string;
  discountPercent: number;
  minSubtotal: number;
  maxDiscountAmount: number | null;
  maxUses: number | null;
  usedCount: number;
  expiresAt: string | null;
  isActive: boolean;
  createdAt: string;
  createdByAdminId?: string;
}

interface ApiEnvelope<T> {
  success?: boolean;
  message?: string;
  data?: T;
}

const couponCodeRegex = /^[A-Z0-9_-]{3,24}$/;

const createCouponFormSchema = z.object({
  code: z
    .string()
    .trim()
    .transform((val) => val.toUpperCase())
    .refine(
      (val) => couponCodeRegex.test(val),
      "Code must be 3-24 characters using A-Z, 0-9, _ or -"
    ),
  discountPercent: z.coerce
    .number()
    .int("Discount must be a whole number")
    .min(1, "Minimum discount is 1%")
    .max(80, "Maximum discount is 80%"),
  minOrderBdt: z.coerce.number().min(0, "Minimum order cannot be negative").default(0),
  maxDiscountBdt: z.coerce.number().min(1).nullable().optional(),
  maxUses: z.coerce.number().int().min(1).nullable().optional(),
  expiresAt: z.string().nullable().optional(),
});

export async function fetchAdminCouponsAction(): Promise<
  PromoCouponItem[] | null
> {
  await requireRole("ADMIN");

  try {
    const response = await authFetch("/api/orders/coupons");
    if (!response.ok) return null;

    const json = (await response.json()) as ApiEnvelope<PromoCouponItem[]>;
    if (!json.success || !Array.isArray(json.data)) return null;

    return json.data;
  } catch (error: unknown) {
    rethrowIfRedirect(error);
    return null;
  }
}

export async function createAdminCouponAction(formData: FormData): Promise<
  | { success: true; message: string; data: PromoCouponItem }
  | { success: false; message: string }
> {
  await requireRole("ADMIN");

  const minRaw = String(formData.get("minOrderBdt") ?? "").trim();
  const maxDiscRaw = String(formData.get("maxDiscountBdt") ?? "").trim();
  const maxUsesRaw = String(formData.get("maxUses") ?? "").trim();
  const expiresDateRaw = String(formData.get("expiresAt") ?? "").trim();

  const parsed = createCouponFormSchema.safeParse({
    code: String(formData.get("code") ?? ""),
    discountPercent: formData.get("discountPercent"),
    minOrderBdt: minRaw.length > 0 ? Number(minRaw) : 0,
    maxDiscountBdt: maxDiscRaw.length > 0 ? Number(maxDiscRaw) : null,
    maxUses: maxUsesRaw.length > 0 ? Number(maxUsesRaw) : null,
    expiresAt:
      expiresDateRaw.length > 0
        ? new Date(`${expiresDateRaw}T23:59:59.000Z`).toISOString()
        : null,
  });

  if (!parsed.success) {
    return {
      success: false,
      message: parsed.error.issues[0]?.message ?? "Invalid coupon input",
    };
  }

  try {
    const response = await authFetch("/api/orders/coupons", {
      method: "POST",
      body: JSON.stringify({
        code: parsed.data.code,
        discountPercent: parsed.data.discountPercent,
        minSubtotal: Math.round(parsed.data.minOrderBdt * 100),
        maxDiscountAmount:
          parsed.data.maxDiscountBdt !== null &&
          parsed.data.maxDiscountBdt !== undefined
            ? Math.round(parsed.data.maxDiscountBdt * 100)
            : null,
        maxUses: parsed.data.maxUses ?? null,
        expiresAt: parsed.data.expiresAt ?? null,
      }),
    });

    const json = (await response.json()) as ApiEnvelope<PromoCouponItem>;
    if (!response.ok || !json.success || !json.data) {
      return {
        success: false,
        message: json.message ?? "Could not create coupon",
      };
    }

    revalidatePath(ROUTES.adminOrders);

    return {
      success: true,
      message: json.message ?? `Coupon ${json.data.code} created`,
      data: json.data,
    };
  } catch (error: unknown) {
    rethrowIfRedirect(error);
    return {
      success: false,
      message: "Could not reach server. Please try again.",
    };
  }
}

export async function toggleAdminCouponAction(code: string): Promise<
  | { success: true; message: string; data: PromoCouponItem }
  | { success: false; message: string }
> {
  await requireRole("ADMIN");

  try {
    const response = await authFetch(
      `/api/orders/coupons/${encodeURIComponent(code)}/toggle`,
      { method: "PATCH" }
    );

    const json = (await response.json()) as ApiEnvelope<PromoCouponItem>;
    if (!response.ok || !json.success || !json.data) {
      return {
        success: false,
        message: json.message ?? "Could not update coupon",
      };
    }

    revalidatePath(ROUTES.adminOrders);

    return {
      success: true,
      message: json.message ?? "Coupon status updated",
      data: json.data,
    };
  } catch (error: unknown) {
    rethrowIfRedirect(error);
    return {
      success: false,
      message: "Could not reach server. Please try again.",
    };
  }
}

export async function deleteAdminCouponAction(code: string): Promise<
  | { success: true; message: string; data: { code: string } }
  | { success: false; message: string }
> {
  await requireRole("ADMIN");

  try {
    const response = await authFetch(
      `/api/orders/coupons/${encodeURIComponent(code)}`,
      { method: "DELETE" }
    );

    const json = (await response.json()) as ApiEnvelope<{ code: string }>;
    if (!response.ok || !json.success || !json.data) {
      return {
        success: false,
        message: json.message ?? "Could not delete coupon",
      };
    }

    revalidatePath(ROUTES.adminOrders);

    return {
      success: true,
      message: json.message ?? "Coupon deleted",
      data: json.data,
    };
  } catch (error: unknown) {
    rethrowIfRedirect(error);
    return {
      success: false,
      message: "Could not reach server. Please try again.",
    };
  }
}