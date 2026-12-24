"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import {
  ROUTES,
  type DigitalFileType,
  type ProductStatus,
} from "@/constants/domain";
import {
  authFetch,
  requireRole,
  rethrowIfRedirect,
} from "@/lib/auth/session";

export interface AdminProductItem {
  _id: string;
  sellerId: string;
  sellerName: string;
  categoryId: string;
  categoryName: string;
  title: string;
  slug: string;
  shortDescription: string;
  fullDescription: string;
  thumbnailUrl: string;
  previewUrls: string[];
  fileType: DigitalFileType;
  fileSizeBytes: number;
  price: number;
  discountPrice: number | null;
  tags: string[];
  status: ProductStatus;
  rejectionReason: string | null;
  totalSales: number;
  averageRating: number;
  reviewCount: number;
  createdAt: string;
}

interface ApiResponse<T> {
  success?: boolean;
  message?: string;
  data?: T;
}

export type ProductMutationResult =
  | { success: true; message: string; data: AdminProductItem }
  | { success: false; message: string };

export type AdminDeleteProductResult =
  | {
      success: true;
      message: string;
      data: { action: "DELETED" | "ARCHIVED"; productId: string };
    }
  | { success: false; message: string };

const moderateSchema = z
  .object({
    action: z.enum(["APPROVE", "REJECT"]),
    rejectionReason: z
      .string()
      .trim()
      .min(5, "Rejection reason must be at least 5 characters")
      .max(300, "Rejection reason cannot exceed 300 characters")
      .optional(),
  })
  .refine((data) => data.action !== "REJECT" || Boolean(data.rejectionReason), {
    message: "Rejection reason is required when rejecting a product",
  });

export async function fetchAdminProducts(): Promise<AdminProductItem[] | null> {
  await requireRole("ADMIN");

  const response = await authFetch("/api/products/admin?limit=50");
  if (!response.ok) {
    return null;
  }

  const json = (await response.json()) as ApiResponse<AdminProductItem[]>;
  if (!json.success || !Array.isArray(json.data)) {
    return null;
  }

  return json.data;
}

export async function moderateAdminProductAction(
  productId: string,
  input: { action: "APPROVE" | "REJECT"; rejectionReason?: string }
): Promise<ProductMutationResult> {
  await requireRole("ADMIN");

  const parsed = moderateSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      message: parsed.error.issues[0]?.message ?? "Invalid moderation input",
    };
  }

  try {
    const response = await authFetch(`/api/products/${productId}/moderation`, {
      method: "PATCH",
      body: JSON.stringify(parsed.data),
    });

    const json = (await response.json()) as ApiResponse<AdminProductItem>;
    if (!response.ok || !json.success || !json.data) {
      return {
        success: false,
        message: json.message ?? "Could not update product status",
      };
    }

    revalidatePath(ROUTES.adminProducts);
    revalidatePath("/explore-products");

    return {
      success: true,
      message: json.message ?? "Product moderation saved",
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

export async function archiveAdminProductAction(
  productId: string
): Promise<ProductMutationResult> {
  await requireRole("ADMIN");

  try {
    const response = await authFetch(`/api/products/${productId}/archive`, {
      method: "PATCH",
    });

    const json = (await response.json()) as ApiResponse<AdminProductItem>;
    if (!response.ok || !json.success || !json.data) {
      return {
        success: false,
        message: json.message ?? "Could not archive product",
      };
    }

    revalidatePath(ROUTES.adminProducts);
    revalidatePath("/explore-products");

    return {
      success: true,
      message: json.message ?? "Product archived",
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

export async function deleteAdminProductAction(
  productId: string
): Promise<AdminDeleteProductResult> {
  await requireRole("ADMIN");

  try {
    const response = await authFetch(`/api/products/${productId}`, {
      method: "DELETE",
    });

    const json = (await response.json()) as ApiResponse<{
      action: "DELETED" | "ARCHIVED";
      productId: string;
    }>;

    if (!response.ok || !json.success || !json.data) {
      return {
        success: false,
        message: json.message ?? "Could not delete product",
      };
    }

    revalidatePath(ROUTES.adminProducts);
    revalidatePath("/explore-products");

    return {
      success: true,
      message: json.message ?? "Product removed",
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