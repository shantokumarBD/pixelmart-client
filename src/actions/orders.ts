"use server";

import { z } from "zod";
import { authFetch, requireRole, rethrowIfRedirect } from "@/lib/auth/session";
import {
  checkoutStatusResponseSchema,
  createOrderResponseSchema,
  orderPreviewResponseSchema,
  type CheckoutStatusData,
  type CreateOrderData,
  type OrderPreviewData,
} from "@/validations/order";

const orderIdsSchema = z
  .array(z.string().trim().min(1))
  .min(1, "Select at least one product")
  .max(20, "Maximum 20 products per checkout");

const couponInputSchema = z
  .string()
  .trim()
  .max(24, "Coupon code cannot exceed 24 characters")
  .optional();

const sessionIdSchema = z.string().trim().min(1, "Session ID is required");

interface OrderApiEnvelope {
  success?: boolean;
  message?: string;
  code?: string;
  data?: unknown;
}

export type OrderPreviewActionResult =
  | { success: true; data: OrderPreviewData }
  | { success: false; message: string; code?: string };

export type CreateOrderActionResult =
  | { success: true; message: string; data: CreateOrderData }
  | { success: false; message: string; code?: string };

export type CheckoutStatusActionResult =
  | { success: true; data: CheckoutStatusData }
  | { success: false; message: string };

export async function previewOrderAction(
  productIds: string[],
  couponCode?: string
): Promise<OrderPreviewActionResult> {
  await requireRole("BUYER");

  const parsedIds = orderIdsSchema.safeParse(productIds);
  if (!parsedIds.success) {
    return {
      success: false,
      message: parsedIds.error.issues[0]?.message ?? "Invalid checkout items",
      code: "VALIDATION_ERROR",
    };
  }

  const parsedCoupon = couponInputSchema.safeParse(couponCode);
  if (!parsedCoupon.success) {
    return {
      success: false,
      message: parsedCoupon.error.issues[0]?.message ?? "Invalid coupon code",
      code: "VALIDATION_ERROR",
    };
  }

  const trimmedCoupon = parsedCoupon.data?.trim();

  try {
    const response = await authFetch("/api/orders/preview", {
      method: "POST",
      body: JSON.stringify({
        productIds: parsedIds.data,
        ...(trimmedCoupon ? { couponCode: trimmedCoupon } : {}),
      }),
    });

    const json = (await response.json()) as OrderApiEnvelope;
    if (!response.ok || !json.success) {
      return {
        success: false,
        message: json.message ?? "Could not validate your order",
        code: json.code,
      };
    }

    const parsedData = orderPreviewResponseSchema.safeParse(json.data);
    if (!parsedData.success) {
      return {
        success: false,
        message: "Received invalid order preview from server",
      };
    }

    return { success: true, data: parsedData.data };
  } catch (error: unknown) {
    rethrowIfRedirect(error);
    return {
      success: false,
      message: "Could not reach server. Please try again.",
    };
  }
}

export async function createOrderCheckoutAction(
  productIds: string[],
  couponCode?: string
): Promise<CreateOrderActionResult> {
  await requireRole("BUYER");

  const parsedIds = orderIdsSchema.safeParse(productIds);
  if (!parsedIds.success) {
    return {
      success: false,
      message: parsedIds.error.issues[0]?.message ?? "Invalid checkout items",
      code: "VALIDATION_ERROR",
    };
  }

  const parsedCoupon = couponInputSchema.safeParse(couponCode);
  if (!parsedCoupon.success) {
    return {
      success: false,
      message: parsedCoupon.error.issues[0]?.message ?? "Invalid coupon code",
      code: "VALIDATION_ERROR",
    };
  }

  const trimmedCoupon = parsedCoupon.data?.trim();

  try {
    const response = await authFetch("/api/orders", {
      method: "POST",
      body: JSON.stringify({
        productIds: parsedIds.data,
        ...(trimmedCoupon ? { couponCode: trimmedCoupon } : {}),
      }),
    });

    const json = (await response.json()) as OrderApiEnvelope;
    if (!response.ok || !json.success) {
      return {
        success: false,
        message: json.message ?? "Could not start Stripe checkout",
        code: json.code,
      };
    }

    const parsedData = createOrderResponseSchema.safeParse(json.data);
    if (!parsedData.success || !parsedData.data.checkoutUrl) {
      return {
        success: false,
        message: "Stripe checkout URL is unavailable right now",
      };
    }

    return {
      success: true,
      message: json.message ?? "Checkout session created",
      data: parsedData.data,
    };
  } catch (error: unknown) {
    rethrowIfRedirect(error);
    return {
      success: false,
      message: "Could not reach server. Please try again.",
    };
  }
}

export async function getCheckoutStatusAction(
  sessionId: string
): Promise<CheckoutStatusActionResult> {
  await requireRole("BUYER");

  const parsedId = sessionIdSchema.safeParse(sessionId);
  if (!parsedId.success) {
    return { success: false, message: "Missing payment session ID" };
  }

  try {
    const response = await authFetch(
      `/api/payments/checkout/status?session_id=${encodeURIComponent(
        parsedId.data
      )}`
    );

    const json = (await response.json()) as OrderApiEnvelope;
    if (!response.ok || !json.success) {
      return {
        success: false,
        message: json.message ?? "Could not verify payment status",
      };
    }

    const parsedData = checkoutStatusResponseSchema.safeParse(json.data);
    if (!parsedData.success) {
      return {
        success: false,
        message: "Received invalid payment status from server",
      };
    }

    return { success: true, data: parsedData.data };
  } catch (error: unknown) {
    rethrowIfRedirect(error);
    return {
      success: false,
      message: "Could not reach server. Please try again.",
    };
  }
}

export async function cancelPaymentAction(
  sessionId: string
): Promise<{ success: boolean; message: string }> {
  await requireRole("BUYER");

  const parsedId = sessionIdSchema.safeParse(sessionId);
  if (!parsedId.success) {
    return { success: false, message: "Missing payment session ID" };
  }

  try {
    const response = await authFetch("/api/payments/cancel", {
      method: "POST",
      body: JSON.stringify({ sessionId: parsedId.data }),
    });

    const json = (await response.json()) as OrderApiEnvelope;
    return {
      success: Boolean(response.ok && json.success),
      message: json.message ?? "Checkout session updated",
    };
  } catch (error: unknown) {
    rethrowIfRedirect(error);
    return {
      success: false,
      message: "Could not reach server.",
    };
  }
}