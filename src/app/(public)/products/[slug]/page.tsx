import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductDetailView } from "@/components/products/ProductDetailView";
import { fetchProductBySlug } from "@/lib/api/catalog";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await fetchProductBySlug(slug);

  if (!product) {
    return {
      title: "Product not found",
      robots: { index: false, follow: false },
    };
  }

  return {
    title: product.title,
    description: product.shortDescription,
    openGraph: {
      title: product.title,
      description: product.shortDescription,
      type: "website",
      images: product.thumbnailUrl ? [{ url: product.thumbnailUrl }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: product.title,
      description: product.shortDescription,
      images: product.thumbnailUrl ? [product.thumbnailUrl] : undefined,
    },
  };
}

async function ProductDetailLoader({
  paramsPromise,
}: {
  paramsPromise: Promise<{ slug: string }>;
}) {
  const { slug } = await paramsPromise;
  const product = await fetchProductBySlug(slug);

  if (!product) {
    notFound();
  }

  return <ProductDetailView product={product} />;
}

function ProductDetailSkeleton() {
  return (
    <main className="w-full px-4 sm:px-6 pt-5 pb-16">
      <div className="max-w-[1120px] mx-auto flex flex-col gap-8 animate-pulse">
        <div className="h-5 w-64 rounded-sm bg-fog" />
        <div className="flex flex-col lg:flex-row gap-8">
          <div className="w-full lg:w-[60%] aspect-[16/10] rounded-card bg-fog" />
          <div className="w-full lg:w-[40%] h-96 rounded-card bg-fog" />
        </div>
      </div>
    </main>
  );
}

export default function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={<ProductDetailSkeleton />}>
      <ProductDetailLoader paramsPromise={params} />
    </Suspense>
  );
}