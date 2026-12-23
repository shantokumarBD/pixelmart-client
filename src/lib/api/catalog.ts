import type { DigitalFileType } from "@/constants/domain";
import { clientEnv } from "@/lib/env";

export interface CategoryItem {
  _id: string;
  name: string;
  slug: string;
  description: string | null;
  isActive: boolean;
  sortOrder: number;
}

export interface PublicProduct {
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
  totalSales: number;
  averageRating: number;
  reviewCount: number;
  version?: string;
  updateNote?: string | null;
  lastUpdatedAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ProductDetail extends PublicProduct {
  sellerImage: string | null;
  sellerBio: string | null;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ProductListParams {
  search?: string;
  category?: string;
  fileType?: string;
  minPrice?: number;
  maxPrice?: number;
  rating?: number;
  sort?: string;
  page?: number;
  limit?: number;
}

const EMPTY_META: PaginationMeta = {
  page: 1,
  limit: 12,
  total: 0,
  totalPages: 0,
};

export async function fetchActiveCategories(): Promise<CategoryItem[]> {
  try {
    const res = await fetch(`${clientEnv.NEXT_PUBLIC_API_URL}/api/categories`, {
      cache: "no-store",
      signal: AbortSignal.timeout(10000),
    });

    if (!res.ok) return [];

    const json = (await res.json()) as {
      success?: boolean;
      data?: CategoryItem[];
    };

    return json.success && Array.isArray(json.data) ? json.data : [];
  } catch {
    return [];
  }
}

export async function fetchPublicProducts(
  params: ProductListParams = {}
): Promise<{ products: PublicProduct[]; meta: PaginationMeta }> {
  try {
    const searchParams = new URLSearchParams();

    if (params.search) searchParams.set("search", params.search);
    if (params.category) searchParams.set("category", params.category);
    if (params.fileType) searchParams.set("fileType", params.fileType);
    if (params.minPrice !== undefined) {
      searchParams.set("minPrice", String(params.minPrice));
    }
    if (params.maxPrice !== undefined) {
      searchParams.set("maxPrice", String(params.maxPrice));
    }
    if (params.rating !== undefined && params.rating > 0) {
      searchParams.set("rating", String(params.rating));
    }
    if (params.sort) searchParams.set("sort", params.sort);
    if (params.page) searchParams.set("page", String(params.page));
    if (params.limit) searchParams.set("limit", String(params.limit));

    const queryString = searchParams.toString();
    const url = `${clientEnv.NEXT_PUBLIC_API_URL}/api/products${
      queryString ? `?${queryString}` : ""
    }`;

    const res = await fetch(url, {
      cache: "no-store",
      signal: AbortSignal.timeout(10000),
    });

    if (!res.ok) {
      return { products: [], meta: EMPTY_META };
    }

    const json = (await res.json()) as {
      success?: boolean;
      data?: PublicProduct[];
      meta?: PaginationMeta;
    };

    if (!json.success || !Array.isArray(json.data)) {
      return { products: [], meta: EMPTY_META };
    }

    return {
      products: json.data,
      meta: json.meta ?? EMPTY_META,
    };
  } catch {
    return { products: [], meta: EMPTY_META };
  }
}

export async function fetchProductBySlug(
  slug: string
): Promise<ProductDetail | null> {
  try {
    const res = await fetch(
      `${clientEnv.NEXT_PUBLIC_API_URL}/api/products/${encodeURIComponent(slug)}`,
      {
        cache: "no-store",
        signal: AbortSignal.timeout(10000),
      }
    );

    if (!res.ok) return null;

    const json = (await res.json()) as {
      success?: boolean;
      data?: ProductDetail;
    };

    return json.success && json.data ? json.data : null;
  } catch {
    return null;
  }
}