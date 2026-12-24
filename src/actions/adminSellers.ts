"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import type { SellerVerificationData } from "@/actions/sellerApplication";
import {
  ROUTES,
  type SellerApplicationStatus,
  type UserRole,
  type UserStatus,
} from "@/constants/domain";
import {
  authFetch,
  requireRole,
  rethrowIfRedirect,
} from "@/lib/auth/session";

export interface SellerApplicantItem {
  _id: string;
  name: string;
  email: string;
  image?: string | null;
  role: UserRole;
  status: UserStatus;
  createdAt: string;
  sellerApplication: {
    storeName: string | null;
    storeDescription: string | null;
    portfolioUrl: string | null;
    status: SellerApplicationStatus;
    rejectionReason: string | null;
    submittedAt: string | null;
    reviewedAt: string | null;
  };
}

export interface SellerVerificationItem {
  _id: string;
  name: string;
  email: string;
  image?: string | null;
  role: UserRole;
  status: UserStatus;
  createdAt: string;
  sellerApplication: {
    storeName: string | null;
  };
  sellerVerification: SellerVerificationData;
}

interface ApiResponse<T> {
  success?: boolean;
  message?: string;
  data?: T;
}

export type ReviewSellerResult =
  | {
      success: true;
      message: string;
      data: {
        _id: string;
        role: UserRole;
        sellerApplication: SellerApplicantItem["sellerApplication"];
      };
    }
  | { success: false; message: string };

export type ReviewVerificationResult =
  | {
      success: true;
      message: string;
      data: {
        _id: string;
        role: UserRole;
        sellerVerification: SellerVerificationData;
      };
    }
  | { success: false; message: string };

const reviewInputSchema = z
  .object({
    action: z.enum(["APPROVE", "REJECT"]),
    rejectionReason: z
      .string()
      .trim()
      .min(5, "Rejection reason must be at least 5 characters")
      .max(300, "Rejection reason cannot exceed 300 characters")
      .optional(),
  })
  .refine((val) => val.action !== "REJECT" || Boolean(val.rejectionReason), {
    message: "Rejection reason is required when rejecting a request",
  });

export async function fetchSellerApplications(): Promise<
  SellerApplicantItem[] | null
> {
  await requireRole("ADMIN");

  const response = await authFetch("/api/seller-applications?limit=50");
  if (!response.ok) {
    return null;
  }

  const json = (await response.json()) as ApiResponse<SellerApplicantItem[]>;
  if (!json.success || !Array.isArray(json.data)) {
    return null;
  }

  return json.data;
}

export async function reviewSellerApplicationAction(
  applicantId: string,
  input: { action: "APPROVE" | "REJECT"; rejectionReason?: string }
): Promise<ReviewSellerResult> {
  await requireRole("ADMIN");

  const parsed = reviewInputSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      message:
        parsed.error.issues[0]?.message ?? "Invalid review request payload",
    };
  }

  try {
    const response = await authFetch(
      `/api/seller-applications/${applicantId}/review`,
      {
        method: "PATCH",
        body: JSON.stringify(parsed.data),
      }
    );

    const json = (await response.json()) as ApiResponse<{
      _id: string;
      role: UserRole;
      sellerApplication: SellerApplicantItem["sellerApplication"];
    }>;

    if (!response.ok || !json.success || !json.data) {
      return {
        success: false,
        message: json.message ?? "Could not review seller application",
      };
    }

    revalidatePath(ROUTES.adminSellers);

    return {
      success: true,
      message:
        json.message ??
        (parsed.data.action === "APPROVE"
          ? "Seller application approved"
          : "Seller application rejected"),
      data: json.data,
    };
  } catch (error: unknown) {
    rethrowIfRedirect(error);
    return {
      success: false,
      message: "Could not reach server. Please try again.",
    };
  }
}

export async function fetchSellerVerifications(): Promise<
  SellerVerificationItem[] | null
> {
  await requireRole("ADMIN");

  const response = await authFetch(
    "/api/seller-applications/verification?limit=50"
  );
  if (!response.ok) {
    return null;
  }

  const json = (await response.json()) as ApiResponse<SellerVerificationItem[]>;
  if (!json.success || !Array.isArray(json.data)) {
    return null;
  }

  return json.data;
}

export async function reviewSellerVerificationAction(
  sellerId: string,
  input: { action: "APPROVE" | "REJECT"; rejectionReason?: string }
): Promise<ReviewVerificationResult> {
  await requireRole("ADMIN");

  const parsed = reviewInputSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      message:
        parsed.error.issues[0]?.message ?? "Invalid verification review input",
    };
  }

  try {
    const response = await authFetch(
      `/api/seller-applications/verification/${sellerId}`,
      {
        method: "PATCH",
        body: JSON.stringify(parsed.data),
      }
    );

    const json = (await response.json()) as ApiResponse<{
      _id: string;
      role: UserRole;
      sellerVerification: SellerVerificationData;
    }>;

    if (!response.ok || !json.success || !json.data) {
      return {
        success: false,
        message: json.message ?? "Could not review seller verification",
      };
    }

    revalidatePath(ROUTES.adminSellers);
    revalidatePath(ROUTES.home);
    revalidatePath(ROUTES.sellerProfile(sellerId));

    return {
      success: true,
      message:
        json.message ??
        (parsed.data.action === "APPROVE"
          ? "Seller verification approved"
          : "Seller verification rejected"),
      data: json.data,
    };
  } catch (error: unknown) {
    rethrowIfRedirect(error);
    return {
      success: false,
      message: "Could not reach server. Please try again.",
    };
  }
}