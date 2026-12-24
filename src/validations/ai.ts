import { z } from "zod";
import { publicSellerProductSchema } from "@/validations/analytics";
import type { CartItem } from "@/validations/order";

export const aiProductSummarySchema = publicSellerProductSchema.extend({
  tags: z.array(z.string()).default([]),
});

export const chatHistoryItemSchema = z.object({
  role: z.enum(["user", "assistant"]),
  text: z.string().trim().min(1).max(400),
});

export const recommendInputSchema = z.object({
  query: z
    .string()
    .trim()
    .min(3, "Please describe what you need (at least 3 characters)")
    .max(400, "Query cannot exceed 400 characters"),
  history: z.array(chatHistoryItemSchema).max(6).default([]),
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
    "ADD_TO_CART",
    "REMOVE_FROM_CART",
    "ADD_TO_WISHLIST",
    "REMOVE_FROM_WISHLIST",
    "GO_CHECKOUT",
  ]),
  productId: z.string().optional(),
  slug: z.string().optional(),
  title: z.string().optional(),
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
});

export const chatResponseSchema = z.object({
  source: z.enum(["gemini", "fallback"]),
  replyText: z.string().min(1),
  comparedProducts: z.array(aiProductSummarySchema).default([]),
  action: aiActionSchema.default({ type: "NONE" }),
});

export type AiProductSummary = z.infer<typeof aiProductSummarySchema>;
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