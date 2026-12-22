"use server";

import { z } from "zod";
import { authFetch, requireRole } from "@/lib/auth/session";
import {
  createOrderResponseSchema,
  orderPreviewResponseSchema,
  type CreateOrderData,
  type OrderPreviewData,
} from "@/validations/order";

const orderIdsSchema = z
  .array(z.string().trim().min(1))
  .min(1, "Select at least one product")
  .max(20, "Maximum 20 products per checkout");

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

export async function previewOrderAction(
  productIds: string[]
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

  try {
    const response = await authFetch("/api/orders/preview", {
      method: "POST",
      body: JSON.stringify({ productIds: parsedIds.data }),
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
  } catch {
    return {
      success: false,
      message: "Could not reach server. Please try again.",
    };
  }
}

export async function createOrderCheckoutAction(
  productIds: string[]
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

  try {
    const response = await authFetch("/api/orders", {
      method: "POST",
      body: JSON.stringify({ productIds: parsedIds.data }),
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
  } catch {
    return {
      success: false,
      message: "Could not reach server. Please try again.",
    };
  }
}