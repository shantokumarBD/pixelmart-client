import { Suspense } from "react";
import {
  ExploreCatalog,
  type ExploreFilterState,
} from "@/components/products/ExploreCatalog";
import { ProductCardSkeleton } from "@/components/products/ProductCard";
import {
  fetchActiveCategories,
  fetchPublicProducts,
} from "@/lib/api/catalog";
import { bdtToPaisa } from "@/lib/format";

function readParam(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value[0] ?? "";
  return value ?? "";
}

function toOptionalPaisa(bdtText: string): number | undefined {
  if (!bdtText) return undefined;
  const parsed = Number(bdtText);
  if (!Number.isFinite(parsed) || parsed < 0) return undefined;
  return bdtToPaisa(parsed);
}

async function ExploreLoader({
  searchParamsPromise,
}: {
  searchParamsPromise: Promise<Record<string, string | string[] | undefined>>;
}) {
  const raw = await searchParamsPromise;

  const filters: ExploreFilterState = {
    search: readParam(raw.search).trim(),
    category: readParam(raw.category).trim(),
    minPrice: readParam(raw.minPrice).trim(),
    maxPrice: readParam(raw.maxPrice).trim(),
    rating: readParam(raw.rating).trim(),
    fileType: readParam(raw.fileType).trim(),
    sort: readParam(raw.sort).trim() || "recent",
  };

  const pageNumber = Math.max(1, Number(readParam(raw.page)) || 1);
  const ratingNumber = Number(filters.rating);

  const [categories, catalog] = await Promise.all([
    fetchActiveCategories(),
    fetchPublicProducts({
      search: filters.search || undefined,
      category: filters.category || undefined,
      minPrice: toOptionalPaisa(filters.minPrice),
      maxPrice: toOptionalPaisa(filters.maxPrice),
      rating:
        Number.isFinite(ratingNumber) && ratingNumber > 0
          ? ratingNumber
          : undefined,
      fileType: filters.fileType || undefined,
      sort: filters.sort,
      page: pageNumber,
      limit: 12,
    }),
  ]);

  return (
    <ExploreCatalog
      categories={categories}
      products={catalog.products}
      meta={catalog.meta}
      filters={filters}
    />
  );
}

function ExploreSkeleton() {
  return (
    <main className="w-full max-w-[1120px] mx-auto px-4 sm:px-6 pt-4 pb-14">
      <div className="h-16 rounded-card bg-snow border border-fog animate-pulse mb-5" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {Array.from({ length: 6 }).map((_, idx) => (
          <ProductCardSkeleton key={idx} />
        ))}
      </div>
    </main>
  );
}

export default function ExploreProductsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <Suspense fallback={<ExploreSkeleton />}>
      <ExploreLoader searchParamsPromise={searchParams} />
    </Suspense>
  );
}