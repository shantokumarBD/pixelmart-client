"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import type { SellerApplicationStatus, UserRole } from "@/constants/domain";
import { authFetch, getSessionWithRetry } from "@/lib/auth/session";

export interface SellerApplicationData {
  storeName: string | null;
  storeDescription: string | null;
  portfolioUrl: string | null;
  status: SellerApplicationStatus;
  rejectionReason: string | null;
  submittedAt: string | null;
  reviewedAt: string | null;
}

export interface MySellerApplicationResponse {
  role: UserRole;
  sellerApplication: SellerApplicationData;
}

export type SubmitApplicationResult =
  | { success: true; message: string; data: MySellerApplicationResponse }
  | { success: false; message: string; fieldErrors?: Record<string, string> };

interface ApiResponse<T> {
  success?: boolean;
  message?: string;
  data?: T;
}

const optionalUrlSchema = z
  .string()
  .trim()
  .url("Enter a full URL starting with https:// or leave blank")
  .refine(
    (val) => val.startsWith("https://") || val.startsWith("http://"),
    "URL must start with http:// or https://"
  )
  .nullable();

const submitFormSchema = z.object({
  storeName: z
    .string()
    .trim()
    .min(3, "Store name is required (at least 3 characters)")
    .max(80, "Store name cannot exceed 80 characters"),
  storeDescription: z
    .string()
    .trim()
    .min(20, "Write at least 20 characters describing your products")
    .max(300, "Store description cannot exceed 300 characters"),
  portfolioUrl: optionalUrlSchema,
  acceptTerms: z.literal(true, {
    message: "You must accept the seller terms to continue",
  }),
});

export async function fetchMySellerApplication(): Promise<MySellerApplicationResponse | null> {
  const session = await getSessionWithRetry();
  if (!session) {
    return null;
  }

  try {
    const response = await authFetch("/api/seller-applications/me");
    if (!response.ok) return null;

    const json = (await response.json()) as ApiResponse<MySellerApplicationResponse>;
    if (!json.success || !json.data) return null;

    return json.data;
  } catch (error: unknown) {
    const isNextRedirect =
      error instanceof Error &&
      "digest" in error &&
      String((error as { digest?: unknown }).digest).startsWith("NEXT_REDIRECT");

    if (isNextRedirect) {
      throw error;
    }

    return null;
  }
}

export async function submitSellerApplicationAction(
  formData: FormData
): Promise<SubmitApplicationResult> {
  const portfolioRaw = String(formData.get("portfolioUrl") ?? "").trim();

  const parsed = submitFormSchema.safeParse({
    storeName: String(formData.get("storeName") ?? "").trim(),
    storeDescription: String(formData.get("storeDescription") ?? "").trim(),
    portfolioUrl: portfolioRaw.length > 0 ? portfolioRaw : null,
    acceptTerms: formData.get("acceptTerms") === "on",
  });

  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      if (!fieldErrors[key]) {
        fieldErrors[key] = issue.message;
      }
    }

    return {
      success: false,
      message: parsed.error.issues[0]?.message ?? "Please fix the highlighted fields",
      fieldErrors,
    };
  }

  try {
    const response = await authFetch("/api/seller-applications", {
      method: "POST",
      body: JSON.stringify({
        storeName: parsed.data.storeName,
        storeDescription: parsed.data.storeDescription,
        portfolioUrl: parsed.data.portfolioUrl,
      }),
    });

    const json = (await response.json()) as ApiResponse<MySellerApplicationResponse>;

    if (!response.ok || !json.success || !json.data) {
      return {
        success: false,
        message: json.message ?? "Could not submit application",
      };
    }

    revalidatePath("/become-seller");

    return {
      success: true,
      message: json.message ?? "Seller application submitted for review",
      data: json.data,
    };
  } catch (error: unknown) {
    const isNextRedirect =
      error instanceof Error &&
      "digest" in error &&
      String((error as { digest?: unknown }).digest).startsWith("NEXT_REDIRECT");

    if (isNextRedirect) {
      throw error;
    }

    return {
      success: false,
      message: "Could not reach server. Please try again.",
    };
  }
}