import { z } from "zod";
import { publicSellerProductSchema } from "@/validations/analytics";
import type { CartItem } from "@/validations/order";

export const aiProductSummarySchema = publicSellerProductSchema.extend({
  tags: z.array(z.string()).default([]),
  version: z.string().optional(),
});

export const lockedFeatureSchema = z.enum([
  "CART",
  "WISHLIST",
  "COMPARE",
  "CHECKOUT",
  "ORDERS",
  "COUPONS",
]);

export const exploreParamsSchema = z.object({
  search: z.string().optional(),
  category: z.string().optional(),
  minPrice: z.string().optional(),
  maxPrice: z.string().optional(),
  rating: z.string().optional(),
  fileType: z.string().optional(),
  sort: z.enum(["recent", "popular", "price-low", "price-high"]).optional(),
});

export const recommendedCouponSchema = z.object({
  code: z.string().min(1),
  discountPercent: z.number().positive(),
  minSubtotalBdt: z.number().nonnegative(),
  maxDiscountBdt: z.number().nullable(),
});

export const chatHistoryItemSchema = z.object({
  role: z.enum(["user", "assistant"]),
  text: z.string().trim().min(1).max(400),
});

export const recommendInputSchema = z.object({
  query: z
    .string()
    .trim()
    .min(2, "Please describe what you need (at least 2 characters)")
    .max(400, "Query cannot exceed 400 characters"),
  history: z.array(chatHistoryItemSchema).max(6).default([]),
  currentProductSlug: z.string().trim().max(160).optional(),
});

export const recommendationItemSchema = z.object({
  product: aiProductSummarySchema,
  reason: z.string().min(1),
});

export const aiActionSchema = z.object({
  type: z.enum([
    "NONE",
    "NAVIGATE_HOME",
    "NAVIGATE_ABOUT",
    "NAVIGATE_CONTACT",
    "NAVIGATE_EXPLORE",
    "NAVIGATE_PRODUCT",
    "NAVIGATE_COMPARE",
    "ADD_TO_CART",
    "REMOVE_FROM_CART",
    "ADD_TO_WISHLIST",
    "REMOVE_FROM_WISHLIST",
    "GO_CHECKOUT",
    "REQUIRE_AUTH",
  ]),
  productId: z.string().optional(),
  productIds: z.array(z.string()).optional(),
  slug: z.string().optional(),
  title: z.string().optional(),
  lockedFeature: lockedFeatureSchema.optional(),
  exploreParams: exploreParamsSchema.optional(),
});

export const recommendResponseSchema = z.object({
  source: z.enum(["gemini", "fallback"]),
  query: z.string(),
  replyText: z.string().optional(),
  recommendations: z.array(recommendationItemSchema),
  action: aiActionSchema.default({ type: "NONE" }),
});

export const chatInputSchema = z.object({
  message: z
    .string()
    .trim()
    .min(2, "Please write at least 2 characters")
    .max(400, "Message cannot exceed 400 characters"),
  history: z.array(chatHistoryItemSchema).max(10).default([]),
  currentProductSlug: z.string().trim().max(160).optional(),
  cartProductIds: z.array(z.string().trim().min(1).max(40)).max(20).optional(),
});

export const chatResponseSchema = z.object({
  source: z.enum(["gemini", "fallback"]),
  replyText: z.string().min(1),
  comparedProducts: z.array(aiProductSummarySchema).default([]),
  recommendedCoupon: recommendedCouponSchema.optional(),
  action: aiActionSchema.default({ type: "NONE" }),
});

export type AiProductSummary = z.infer<typeof aiProductSummarySchema>;
export type LockedFeatureType = z.infer<typeof lockedFeatureSchema>;
export type ExploreParams = z.infer<typeof exploreParamsSchema>;
export type RecommendedCoupon = z.infer<typeof recommendedCouponSchema>;
export type AiRecommendationItem = z.infer<typeof recommendationItemSchema>;
export type AiRecommendResponse = z.infer<typeof recommendResponseSchema>;
export type ChatHistoryItem = z.infer<typeof chatHistoryItemSchema>;
export type ChatInput = z.infer<typeof chatInputSchema>;
export type AiAction = z.infer<typeof aiActionSchema>;
export type AiChatResponse = z.infer<typeof chatResponseSchema>;

export function looksLikeCardNumber(text: string): boolean {
  return /\d(?:[\s-]?\d){12,18}/.test(text);
}

export function toCartItemFromAiProduct(product: AiProductSummary): CartItem {
  return {
    productId: product._id,
    slug: product.slug,
    title: product.title,
    sellerName: product.sellerName,
    thumbnailUrl: product.thumbnailUrl,
    fileType: product.fileType,
    regularPrice: product.price,
    unitPrice: product.discountPrice ?? product.price,
  };
}