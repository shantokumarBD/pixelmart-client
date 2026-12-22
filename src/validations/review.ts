import { z } from "zod";

export const reviewMetaSchema = z.object({
  page: z.number().int().min(1),
  limit: z.number().int().min(1),
  total: z.number().int().nonnegative(),
  totalPages: z.number().int().min(1),
});

export const homeReviewSchema = z.object({
  _id: z.string().min(1),
  productId: z.string().min(1),
  buyerName: z.string().min(1),
  productTitle: z.string().min(1),
  rating: z.number().int().min(1).max(5),
  comment: z.string().min(1),
  createdAt: z.string().min(1),
});

export const publicReviewSchema = z.object({
  _id: z.string().min(1),
  productId: z.string().min(1),
  buyerId: z.string().min(1),
  buyerName: z.string().min(1),
  rating: z.number().int().min(1).max(5),
  comment: z.string().min(1),
  createdAt: z.string().min(1),
  updatedAt: z.string().min(1),
});

export const myReviewSchema = z.object({
  _id: z.string().min(1),
  productId: z.string().min(1),
  orderId: z.string().min(1),
  buyerName: z.string().min(1),
  productTitle: z.string().min(1),
  rating: z.number().int().min(1).max(5),
  comment: z.string().min(1),
  isRemoved: z.boolean(),
  moderationReason: z.string().nullable(),
  moderatedAt: z.string().nullable(),
  createdAt: z.string().min(1),
  updatedAt: z.string().min(1),
});

export const sellerReviewSchema = z.object({
  _id: z.string().min(1),
  productId: z.string().min(1),
  buyerName: z.string().min(1),
  productTitle: z.string().min(1),
  rating: z.number().int().min(1).max(5),
  comment: z.string().min(1),
  createdAt: z.string().min(1),
  updatedAt: z.string().min(1),
});

export const adminReviewSchema = z.object({
  _id: z.string().min(1),
  productId: z.string().min(1),
  orderId: z.string().min(1),
  buyerId: z.string().min(1),
  sellerId: z.string().min(1),
  buyerName: z.string().min(1),
  productTitle: z.string().min(1),
  rating: z.number().int().min(1).max(5),
  comment: z.string().min(1),
  isRemoved: z.boolean(),
  moderationReason: z.string().nullable(),
  moderatedBy: z.string().nullable(),
  moderatedAt: z.string().nullable(),
  createdAt: z.string().min(1),
  updatedAt: z.string().min(1),
});

export const createReviewInputSchema = z.object({
  productId: z.string().trim().min(1, "Product is required"),
  rating: z.number().int().min(1, "Please pick a rating").max(5),
  comment: z
    .string()
    .trim()
    .min(10, "Comment must be at least 10 characters")
    .max(600, "Comment cannot exceed 600 characters"),
});

export const updateReviewInputSchema = z.object({
  rating: z.number().int().min(1, "Please pick a rating").max(5),
  comment: z
    .string()
    .trim()
    .min(10, "Comment must be at least 10 characters")
    .max(600, "Comment cannot exceed 600 characters"),
});

export const moderateReviewInputSchema = z.object({
  moderationReason: z
    .string()
    .trim()
    .min(5, "Reason must be at least 5 characters")
    .max(300, "Reason cannot exceed 300 characters"),
});

export type ReviewMeta = z.infer<typeof reviewMetaSchema>;
export type HomeReview = z.infer<typeof homeReviewSchema>;
export type PublicReview = z.infer<typeof publicReviewSchema>;
export type MyReview = z.infer<typeof myReviewSchema>;
export type SellerReview = z.infer<typeof sellerReviewSchema>;
export type AdminReview = z.infer<typeof adminReviewSchema>;