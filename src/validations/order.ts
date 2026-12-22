import { z } from "zod";
import {
  DIGITAL_FILE_TYPES,
  ORDER_STATUSES,
  PAYMENT_STATUSES,
} from "@/constants/domain";

export const cartItemSchema = z.object({
  productId: z.string().min(1),
  slug: z.string().min(1),
  title: z.string().min(1),
  sellerName: z.string().min(1),
  thumbnailUrl: z.string().url(),
  fileType: z.enum(DIGITAL_FILE_TYPES),
  regularPrice: z.number().int().nonnegative(),
  unitPrice: z.number().int().nonnegative(),
});

export const cartStorageSchema = z.array(cartItemSchema);

export const orderPreviewItemSchema = z.object({
  productId: z.string().min(1),
  title: z.string().min(1),
  thumbnailUrl: z.string().url(),
  fileType: z.enum(DIGITAL_FILE_TYPES),
  regularPrice: z.number().int().nonnegative(),
  unitPrice: z.number().int().nonnegative(),
});

export const orderPreviewResponseSchema = z.object({
  items: z.array(orderPreviewItemSchema),
  subtotal: z.number().int().nonnegative(),
  discountAmount: z.number().int().nonnegative(),
  finalAmount: z.number().int().nonnegative(),
  currency: z.string().min(1),
});

export const createOrderResponseSchema = z.object({
  orderId: z.string().min(1),
  orderCode: z.string().min(1),
  checkoutUrl: z.string().url().nullable(),
  stripeSessionId: z.string().min(1),
  subtotal: z.number().int().nonnegative(),
  discountAmount: z.number().int().nonnegative(),
  finalAmount: z.number().int().nonnegative(),
  currency: z.string().min(1),
});

export const checkoutStatusOrderItemSchema = z.object({
  productId: z.string().min(1),
  titleSnapshot: z.string().min(1),
  thumbnailSnapshot: z.string().url(),
  fileTypeSnapshot: z.enum(DIGITAL_FILE_TYPES),
  unitPrice: z.number().int().nonnegative(),
});

export const checkoutStatusResponseSchema = z.object({
  payment: z.object({
    stripeSessionId: z.string().min(1),
    amount: z.number().int().nonnegative(),
    currency: z.string().min(1),
    status: z.enum(PAYMENT_STATUSES),
    validatedAt: z.string().nullable(),
  }),
  order: z.object({
    _id: z.string().min(1),
    orderCode: z.string().min(1),
    subtotal: z.number().int().nonnegative(),
    discountAmount: z.number().int().nonnegative(),
    finalAmount: z.number().int().nonnegative(),
    currency: z.string().min(1),
    paymentStatus: z.enum(PAYMENT_STATUSES),
    orderStatus: z.enum(ORDER_STATUSES),
    paidAt: z.string().nullable(),
    items: z.array(checkoutStatusOrderItemSchema),
  }),
});

export type CartItem = z.infer<typeof cartItemSchema>;
export type OrderPreviewData = z.infer<typeof orderPreviewResponseSchema>;
export type CreateOrderData = z.infer<typeof createOrderResponseSchema>;
export type CheckoutStatusData = z.infer<typeof checkoutStatusResponseSchema>;