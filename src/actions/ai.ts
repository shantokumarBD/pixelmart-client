"use server";

import { z } from "zod";
import { publicSellerProductSchema } from "@/validations/analytics";
import { clientEnv } from "@/lib/env";

const recommendInputSchema = z.object({
  query: z
    .string()
    .trim()
    .min(3, "Please describe what you need (at least 3 characters)")
    .max(400, "Query cannot exceed 400 characters"),
});

const recommendationItemSchema = z.object({
  product: publicSellerProductSchema.extend({
    tags: z.array(z.string()).default([]),
  }),
  reason: z.string().min(1),
});

const recommendResponseSchema = z.object({
  source: z.enum(["gemini", "fallback"]),
  query: z.string(),
  recommendations: z.array(recommendationItemSchema),
});

export type AiRecommendationItem = z.infer<typeof recommendationItemSchema>;
export type AiRecommendResponse = z.infer<typeof recommendResponseSchema>;

export type RecommendProductsResult =
  | { success: true; data: AiRecommendResponse }
  | { success: false; message: string; isValidation?: boolean };

interface ApiEnvelope {
  success?: boolean;
  message?: string;
  data?: unknown;
}

export async function recommendProductsAction(
  rawQuery: string
): Promise<RecommendProductsResult> {
  const parsedInput = recommendInputSchema.safeParse({ query: rawQuery });
  if (!parsedInput.success) {
    return {
      success: false,
      message:
        parsedInput.error.issues[0]?.message ?? "Please describe your project",
      isValidation: true,
    };
  }

  try {
    const response = await fetch(
      `${clientEnv.NEXT_PUBLIC_API_URL}/api/ai/recommend`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsedInput.data),
        cache: "no-store",
        signal: AbortSignal.timeout(15000),
      }
    );

    const json = (await response.json()) as ApiEnvelope;

    if (!response.ok || !json.success) {
      return {
        success: false,
        message: json.message ?? "Could not fetch recommendations right now",
      };
    }

    const parsedData = recommendResponseSchema.safeParse(json.data);
    if (!parsedData.success) {
      return {
        success: false,
        message: "Received unexpected response from AI service",
      };
    }

    return { success: true, data: parsedData.data };
  } catch {
    return {
      success: false,
      message: "Could not reach the recommendation service. Please try again.",
    };
  }
}