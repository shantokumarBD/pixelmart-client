"use server";

import { mutateServerData } from "@/lib/api/serverApi";
import { clientEnv } from "@/lib/env";
import {
  chatInputSchema,
  chatResponseSchema,
  recommendInputSchema,
  recommendResponseSchema,
  type AiChatResponse,
  type AiRecommendResponse,
  type ChatHistoryItem,
  type ChatInput,
} from "@/validations/ai";

export type RecommendProductsResult =
  | { success: true; data: AiRecommendResponse }
  | { success: false; message: string; isValidation?: boolean };

export type ChatWithAiResult =
  | { success: true; data: AiChatResponse }
  | { success: false; message: string; isValidation?: boolean };

interface ApiEnvelope {
  success?: boolean;
  message?: string;
  data?: unknown;
}

export async function recommendProductsAction(
  rawQuery: string,
  history: ChatHistoryItem[] = [],
  currentProductSlug?: string
): Promise<RecommendProductsResult> {
  const parsedInput = recommendInputSchema.safeParse({
    query: rawQuery,
    history,
    ...(currentProductSlug ? { currentProductSlug } : {}),
  });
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
        signal: AbortSignal.timeout(25000),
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

export async function chatWithAiAction(
  rawInput: ChatInput
): Promise<ChatWithAiResult> {
  const parsedInput = chatInputSchema.safeParse(rawInput);
  if (!parsedInput.success) {
    return {
      success: false,
      message:
        parsedInput.error.issues[0]?.message ?? "Please enter a valid message",
      isValidation: true,
    };
  }

  const result = await mutateServerData<unknown>(
    "/api/ai/chat",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(parsedInput.data),
    },
    "Could not reach PixelMart AI right now"
  );

  if (!result.success) {
    return { success: false, message: result.message };
  }

  const parsedData = chatResponseSchema.safeParse(result.data);
  if (!parsedData.success) {
    return {
      success: false,
      message: "Received unexpected response format from AI assistant",
    };
  }

  return { success: true, data: parsedData.data };
}