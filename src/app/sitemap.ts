import type { MetadataRoute } from "next";
import { clientEnv } from "@/lib/env";

interface SitemapProduct {
  slug: string;
  updatedAt?: string;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = clientEnv.NEXT_PUBLIC_APP_URL.replace(/\/+$/, "");

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/`, changeFrequency: "daily", priority: 1 },
    {
      url: `${baseUrl}/explore-products`,
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/become-seller`,
      changeFrequency: "monthly",
      priority: 0.6,
    },
  ];

  try {
    const res = await fetch(
      `${clientEnv.NEXT_PUBLIC_API_URL}/api/products?page=1&limit=50`,
      {
        signal: AbortSignal.timeout(8000),
      }
    );

    if (!res.ok) {
      return staticRoutes;
    }

    const json = (await res.json()) as {
      success?: boolean;
      data?: SitemapProduct[];
    };

    if (!json.success || !Array.isArray(json.data)) {
      return staticRoutes;
    }

    const productRoutes: MetadataRoute.Sitemap = json.data
      .filter((item) => Boolean(item.slug))
      .map((item) => ({
        url: `${baseUrl}/products/${item.slug}`,
        lastModified: item.updatedAt ? new Date(item.updatedAt) : undefined,
        changeFrequency: "weekly",
        priority: 0.8,
      }));

    return [...staticRoutes, ...productRoutes];
  } catch {
    return staticRoutes;
  }
}