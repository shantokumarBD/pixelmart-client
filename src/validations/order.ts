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

export const appliedCouponSchema = z.object({
  code: z.string().min(1),
  discountPercent: z.number().int().positive(),
  discountAmount: z.number().int().nonnegative(),
});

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
  itemDiscountAmount: z.number().int().nonnegative().optional(),
  couponDiscountAmount: z.number().int().nonnegative().optional(),
  discountAmount: z.number().int().nonnegative(),
  finalAmount: z.number().int().nonnegative(),
  appliedCoupon: appliedCouponSchema.nullable().optional(),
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
  appliedCoupon: appliedCouponSchema.nullable().optional(),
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
    couponSnapshot: appliedCouponSchema.nullable().optional(),
    currency: z.string().min(1),
    paymentStatus: z.enum(PAYMENT_STATUSES),
    orderStatus: z.enum(ORDER_STATUSES),
    paidAt: z.string().nullable(),
    items: z.array(checkoutStatusOrderItemSchema),
  }),
});

export const myOrderItemSchema = z.object({
  productId: z.string().min(1),
  sellerId: z.string().min(1),
  titleSnapshot: z.string().min(1),
  thumbnailSnapshot: z.string().url(),
  fileTypeSnapshot: z.enum(DIGITAL_FILE_TYPES),
  unitPrice: z.number().int().nonnegative(),
  quantity: z.number().int().positive(),
  downloadCount: z.number().int().nonnegative(),
  lastDownloadedAt: z.string().nullable(),
});

export const myOrderSchema = z.object({
  _id: z.string().min(1),
  orderCode: z.string().min(1),
  subtotal: z.number().int().nonnegative(),
  discountAmount: z.number().int().nonnegative(),
  finalAmount: z.number().int().nonnegative(),
  couponSnapshot: appliedCouponSchema.nullable().optional(),
  currency: z.string().min(1),
  paymentStatus: z.enum(PAYMENT_STATUSES),
  orderStatus: z.enum(ORDER_STATUSES),
  paidAt: z.string().nullable(),
  createdAt: z.string().min(1),
  items: z.array(myOrderItemSchema),
});

export const ordersMetaSchema = z.object({
  page: z.number().int().min(1),
  limit: z.number().int().min(1),
  total: z.number().int().nonnegative(),
  totalPages: z.number().int().min(1),
});

export const recentDownloadSchema = z.object({
  orderId: z.string().min(1),
  orderCode: z.string().min(1),
  paidAt: z.string().nullable(),
  productId: z.string().min(1),
  titleSnapshot: z.string().min(1),
  thumbnailSnapshot: z.string().url(),
  fileTypeSnapshot: z.enum(DIGITAL_FILE_TYPES),
  downloadCount: z.number().int().nonnegative(),
  lastDownloadedAt: z.string().nullable(),
});

export const signedDownloadResponseSchema = z.object({
  downloadUrl: z.string().url(),
  expiresInSeconds: z.number().int().positive(),
  fileName: z.string().min(1),
  fileType: z.enum(DIGITAL_FILE_TYPES),
  downloadCount: z.number().int().nonnegative(),
  lastDownloadedAt: z.string().min(1),
});

export const productUpdateNotificationSchema = z.object({
  productId: z.string().min(1),
  title: z.string().min(1),
  slug: z.string().min(1),
  thumbnailUrl: z.string().url(),
  fileType: z.enum(DIGITAL_FILE_TYPES),
  version: z.string().min(1),
  updateNote: z.string().nullable(),
  lastUpdatedAt: z.string().nullable(),
  orderCode: z.string().min(1),
  purchasedAt: z.string().nullable(),
  isNewSincePurchase: z.boolean(),
});

export type CartItem = z.infer<typeof cartItemSchema>;
export type AppliedCoupon = z.infer<typeof appliedCouponSchema>;
export type OrderPreviewData = z.infer<typeof orderPreviewResponseSchema>;
export type CreateOrderData = z.infer<typeof createOrderResponseSchema>;
export type CheckoutStatusData = z.infer<typeof checkoutStatusResponseSchema>;
export type MyOrderItem = z.infer<typeof myOrderItemSchema>;
export type MyOrder = z.infer<typeof myOrderSchema>;
export type OrdersMeta = z.infer<typeof ordersMetaSchema>;
export type RecentDownload = z.infer<typeof recentDownloadSchema>;
export type SignedDownloadResponse = z.infer<typeof signedDownloadResponseSchema>;
export type ProductUpdateNotification = z.infer<
  typeof productUpdateNotificationSchema
>;