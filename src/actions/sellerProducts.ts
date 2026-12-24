"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import {
  DIGITAL_FILE_TYPES,
  MAX_PRODUCT_FILE_BYTES,
  MIN_PRODUCT_PRICE_PAISA,
  ROUTES,
  type DigitalFileType,
  type ProductStatus,
} from "@/constants/domain";
import {
  authFetch,
  requireRole,
  rethrowIfRedirect,
} from "@/lib/auth/session";

export type CloudinaryUploadKind = "image" | "product_file";

export interface CloudinarySignData {
  cloudName: string;
  apiKey: string;
  timestamp: number;
  signature: string;
  folder: string;
  resourceType: "image" | "raw";
  uploadType: "upload" | "authenticated";
}

export interface SellerProductItem {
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
  version?: string;
  updateNote?: string | null;
  lastUpdatedAt?: string | null;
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

const httpUrlSchema = z
  .string()
  .trim()
  .url("Must be a valid URL")
  .refine(
    (val) => val.startsWith("https://") || val.startsWith("http://"),
    "URL must start with http:// or https://"
  );

const createProductSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(3, "Title must be at least 3 characters")
      .max(120),
    categoryId: z.string().trim().min(1, "Please select a category"),
    shortDescription: z
      .string()
      .trim()
      .min(10, "Short description must be at least 10 characters")
      .max(240),
    fullDescription: z
      .string()
      .trim()
      .min(20, "Full description must be at least 20 characters")
      .max(5000),
    thumbnailUrl: httpUrlSchema,
    previewUrls: z.array(httpUrlSchema).max(5),
    storageKey: z
      .string()
      .trim()
      .min(3, "Digital deliverable file is required")
      .max(300),
    fileType: z.enum(DIGITAL_FILE_TYPES),
    fileSizeBytes: z.number().int().min(1).max(MAX_PRODUCT_FILE_BYTES),
    price: z
      .number()
      .int()
      .min(MIN_PRODUCT_PRICE_PAISA, "Minimum price is ৳100"),
    discountPrice: z
      .number()
      .int()
      .min(MIN_PRODUCT_PRICE_PAISA, "Minimum discount price is ৳100")
      .nullable()
      .optional(),
    tags: z
      .array(z.string().trim().min(1).max(30))
      .min(1, "Add at least 1 tag")
      .max(10, "Maximum 10 tags allowed"),
  })
  .refine(
    (data) =>
      data.discountPrice === undefined ||
      data.discountPrice === null ||
      data.discountPrice < data.price,
    {
      message: "Discount price must be lower than regular price",
    }
  );

const updateProductSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(3, "Title must be at least 3 characters")
      .max(120),
    categoryId: z.string().trim().min(1, "Please select a category"),
    shortDescription: z
      .string()
      .trim()
      .min(10, "Short description must be at least 10 characters")
      .max(240),
    fullDescription: z
      .string()
      .trim()
      .min(20, "Full description must be at least 20 characters")
      .max(5000),
    thumbnailUrl: httpUrlSchema,
    fileType: z.enum(DIGITAL_FILE_TYPES),
    price: z
      .number()
      .int()
      .min(MIN_PRODUCT_PRICE_PAISA, "Minimum price is ৳100"),
    discountPrice: z
      .number()
      .int()
      .min(MIN_PRODUCT_PRICE_PAISA, "Minimum discount price is ৳100")
      .nullable(),
    tags: z
      .array(z.string().trim().min(1).max(30))
      .min(1, "Add at least 1 tag")
      .max(10, "Maximum 10 tags allowed"),
  })
  .refine(
    (data) =>
      data.discountPrice === null || data.discountPrice < data.price,
    {
      message: "Discount price must be lower than regular price",
    }
  );

const releaseUpdateSchema = z.object({
  version: z
    .string()
    .trim()
    .min(1, "Version is required (e.g. 1.1.0)")
    .max(24, "Version cannot exceed 24 characters"),
  updateNote: z
    .string()
    .trim()
    .min(3, "Update note must be at least 3 characters")
    .max(400, "Update note cannot exceed 400 characters"),
});

export type CreateSellerProductInput = z.infer<typeof createProductSchema>;
export type UpdateSellerProductInput = z.infer<typeof updateProductSchema>;

export async function getCloudinarySignAction(
  kind: CloudinaryUploadKind
): Promise<
  | { success: true; data: CloudinarySignData }
  | { success: false; message: string }
> {
  await requireRole("SELLER", "ADMIN");

  try {
    const response = await authFetch("/api/uploads/cloudinary-sign", {
      method: "POST",
      body: JSON.stringify({ kind }),
    });

    const json = (await response.json()) as ApiResponse<CloudinarySignData>;
    if (!response.ok || !json.success || !json.data) {
      return {
        success: false,
        message: json.message ?? "Could not get upload signature",
      };
    }

    return { success: true, data: json.data };
  } catch (error: unknown) {
    rethrowIfRedirect(error);
    return {
      success: false,
      message: "Could not reach server for upload signature",
    };
  }
}

export async function fetchSellerProductsAction(): Promise<
  SellerProductItem[] | null
> {
  await requireRole("SELLER");

  const response = await authFetch("/api/products/mine?limit=50");
  if (!response.ok) {
    return null;
  }

  const json = (await response.json()) as ApiResponse<SellerProductItem[]>;
  if (!json.success || !Array.isArray(json.data)) {
    return null;
  }

  return json.data;
}

export async function createSellerProductAction(
  input: CreateSellerProductInput
): Promise<
  | { success: true; message: string; data: SellerProductItem }
  | { success: false; message: string }
> {
  await requireRole("SELLER");

  const parsed = createProductSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      message: parsed.error.issues[0]?.message ?? "Please check product fields",
    };
  }

  try {
    const response = await authFetch("/api/products", {
      method: "POST",
      body: JSON.stringify(parsed.data),
    });

    const json = (await response.json()) as ApiResponse<SellerProductItem>;
    if (!response.ok || !json.success || !json.data) {
      return {
        success: false,
        message: json.message ?? "Could not create product",
      };
    }

    revalidatePath(ROUTES.sellerProducts);
    revalidatePath(ROUTES.adminProducts);

    return {
      success: true,
      message: json.message ?? "Product submitted for approval",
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

export async function updateSellerProductAction(
  productId: string,
  input: UpdateSellerProductInput
): Promise<
  | { success: true; message: string; data: SellerProductItem }
  | { success: false; message: string }
> {
  await requireRole("SELLER");

  const parsed = updateProductSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      message: parsed.error.issues[0]?.message ?? "Please check product fields",
    };
  }

  try {
    const response = await authFetch(`/api/products/${productId}`, {
      method: "PATCH",
      body: JSON.stringify(parsed.data),
    });

    const json = (await response.json()) as ApiResponse<SellerProductItem>;
    if (!response.ok || !json.success || !json.data) {
      return {
        success: false,
        message: json.message ?? "Could not update product",
      };
    }

    revalidatePath(ROUTES.sellerProducts);
    revalidatePath(ROUTES.adminProducts);
    revalidatePath(ROUTES.explore);
    revalidatePath(ROUTES.productDetails(json.data.slug));

    return {
      success: true,
      message: json.message ?? "Product updated successfully",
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

export async function updateSellerProductReleaseAction(
  productId: string,
  input: { version: string; updateNote: string }
): Promise<
  | { success: true; message: string; data: SellerProductItem }
  | { success: false; message: string }
> {
  await requireRole("SELLER");

  const parsed = releaseUpdateSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      message:
        parsed.error.issues[0]?.message ?? "Please enter valid release details",
    };
  }

  try {
    const response = await authFetch(`/api/products/${productId}`, {
      method: "PATCH",
      body: JSON.stringify(parsed.data),
    });

    const json = (await response.json()) as ApiResponse<SellerProductItem>;
    if (!response.ok || !json.success || !json.data) {
      return {
        success: false,
        message: json.message ?? "Could not publish product update",
      };
    }

    revalidatePath(ROUTES.sellerProducts);
    revalidatePath(ROUTES.buyerDashboard);
    revalidatePath(ROUTES.buyerPurchases);
    revalidatePath(ROUTES.productDetails(json.data.slug));

    return {
      success: true,
      message: json.message ?? "Release update published for buyers",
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

export async function archiveSellerProductAction(
  productId: string
): Promise<
  | { success: true; message: string; data: SellerProductItem }
  | { success: false; message: string }
> {
  await requireRole("SELLER");

  try {
    const response = await authFetch(`/api/products/${productId}/archive`, {
      method: "PATCH",
    });

    const json = (await response.json()) as ApiResponse<SellerProductItem>;
    if (!response.ok || !json.success || !json.data) {
      return {
        success: false,
        message: json.message ?? "Could not archive product",
      };
    }

    revalidatePath(ROUTES.sellerProducts);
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

export async function deleteSellerProductAction(productId: string): Promise<
  | {
      success: true;
      message: string;
      data: { action: "DELETED" | "ARCHIVED"; productId: string };
    }
  | { success: false; message: string }
> {
  await requireRole("SELLER");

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

    revalidatePath(ROUTES.sellerProducts);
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