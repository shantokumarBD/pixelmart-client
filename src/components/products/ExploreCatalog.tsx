"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ChevronDown,
  PackageSearch,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { ExploreFilters } from "@/components/products/ExploreFilters";
import { ProductCard } from "@/components/products/ProductCard";
import { ProductPagination } from "@/components/products/ProductPagination";
import { Button } from "@/components/ui/button";
import { useEscapeKey } from "@/hooks/useEscapeKey";
import type {
  CategoryItem,
  PaginationMeta,
  PublicProduct,
} from "@/lib/api/catalog";

export interface ExploreFilterState {
  search: string;
  category: string;
  minPrice: string;
  maxPrice: string;
  rating: string;
  fileType: string;
  sort: string;
}

interface ExploreCatalogProps {
  categories: CategoryItem[];
  products: PublicProduct[];
  meta: PaginationMeta;
  filters: ExploreFilterState;
}

const SORT_OPTIONS = [
  { value: "recent", label: "Recently Added" },
  { value: "popular", label: "Best Selling" },
  { value: "price-low", label: "Price: Low to High" },
  { value: "price-high", label: "Price: High to Low" },
] as const;

export function ExploreCatalog({
  categories,
  products,
  meta,
  filters,
}: ExploreCatalogProps) {
  const router = useRouter();
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  useEscapeKey(mobileFiltersOpen, () => setMobileFiltersOpen(false));

  function pushParams(
    patch: Record<string, string>,
    resetPage = true
  ): void {
    const next = new URLSearchParams();
    const merged: Record<string, string> = {
      search: filters.search,
      category: filters.category,
      minPrice: filters.minPrice,
      maxPrice: filters.maxPrice,
      rating: filters.rating,
      fileType: filters.fileType,
      sort: filters.sort,
      ...patch,
    };

    for (const [key, value] of Object.entries(merged)) {
      if (value && !(key === "sort" && value === "recent")) {
        next.set(key, value);
      }
    }

    if (!resetPage && patch.page && Number(patch.page) > 1) {
      next.set("page", patch.page);
    }

    const qs = next.toString();
    router.push(qs ? `/explore-products?${qs}` : "/explore-products");
  }

  function handleSearchSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const term = String(formData.get("search") ?? "").trim();
    pushParams({ search: term });
  }

  function handleResetAll() {
    setMobileFiltersOpen(false);
    router.push("/explore-products");
  }

  const activeCategoryName =
    categories.find(
      (cat) => cat.slug === filters.category || cat._id === filters.category
    )?.name ?? filters.category;

  const activeChips: { key: string; label: string; clear: Record<string, string> }[] =
    [];
  if (filters.category) {
    activeChips.push({
      key: "category",
      label: activeCategoryName,
      clear: { category: "" },
    });
  }
  if (filters.minPrice || filters.maxPrice) {
    const priceLabel =
      filters.minPrice && filters.maxPrice
        ? `৳${filters.minPrice} – ৳${filters.maxPrice}`
        : filters.minPrice
          ? `From ৳${filters.minPrice}`
          : `Under ৳${filters.maxPrice}`;
    activeChips.push({
      key: "price",
      label: priceLabel,
      clear: { minPrice: "", maxPrice: "" },
    });
  }
  if (filters.rating) {
    activeChips.push({
      key: "rating",
      label: `${filters.rating}+ stars`,
      clear: { rating: "" },
    });
  }
  if (filters.fileType) {
    activeChips.push({
      key: "fileType",
      label: filters.fileType,
      clear: { fileType: "" },
    });
  }

  const hasActiveCriteria = Boolean(filters.search) || activeChips.length > 0;

  return (
    <main className="w-full px-4 sm:px-6 pt-4 pb-14">
      <div className="max-w-[1120px] mx-auto flex flex-col gap-5">
      {/* Compact Chalk & Volt Catalog Toolbar */}
      <section
        aria-label="Catalog header and controls"
        className="bg-snow border border-fog rounded-card px-4 py-3 shadow-[0_1px_2px_rgba(11,18,32,0.06)] flex flex-col lg:flex-row lg:items-center justify-between gap-3"
      >
        <div className="flex items-center gap-2.5 shrink-0">
          <span className="w-2.5 h-2.5 rounded-[3px] bg-volt shrink-0" aria-hidden="true" />
          <h1 className="font-h3 text-h3 text-midnight">Explore Products</h1>
          <span className="inline-flex items-center h-6 px-2.5 rounded-full bg-lilac text-midnight font-label text-label-sm tabular-nums">
            {meta.total} {meta.total === 1 ? "item" : "items"}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 flex-1 lg:justify-end">
          {/* Pill Search Bar */}
          <form
            onSubmit={handleSearchSubmit}
            className="w-full sm:flex-1 sm:min-w-[200px] sm:max-w-[360px] flex items-center h-11 sm:h-10 rounded-full bg-chalk border border-fog pl-3.5 pr-1.5 focus-within:bg-snow focus-within:border-iris focus-within:ring-2 focus-within:ring-iris/20 transition-all duration-micro"
          >
            <Search
              size={16}
              strokeWidth={1.75}
              className="text-slate shrink-0"
              aria-hidden="true"
            />
            <input
              key={`search-${filters.search}`}
              name="search"
              type="text"
              defaultValue={filters.search}
              placeholder="Search UI kits, templates, code..."
              aria-label="Search products"
              className="w-full min-w-0 bg-transparent px-2.5 text-body-sm text-midnight placeholder:text-slate focus:outline-none"
            />
            {filters.search ? (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => pushParams({ search: "" })}
                className="w-8 h-8 sm:w-7 sm:h-7 rounded-full bg-snow border border-fog text-midnight hover:bg-fog inline-flex items-center justify-center shrink-0 mr-1 cursor-pointer"
              >
                <X size={14} strokeWidth={1.75} aria-hidden="true" />
              </button>
            ) : null}
            <button
              type="submit"
              className="h-8 sm:h-7 px-3.5 sm:px-3 rounded-full bg-volt text-on-volt font-label text-label-sm shrink-0 hover:brightness-95 transition-all duration-micro cursor-pointer"
            >
              Search
            </button>
          </form>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(true)}
              className="lg:hidden flex-1 sm:flex-none h-10 px-4 rounded-full bg-chalk border border-fog font-label text-label-sm text-midnight inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <SlidersHorizontal size={16} strokeWidth={1.75} aria-hidden="true" />
              <span>Filters</span>
              {activeChips.length > 0 ? (
                <span className="inline-flex items-center justify-center min-w-[18px] h-4.5 px-1.5 rounded-full bg-volt text-on-volt font-label text-label-sm tabular-nums">
                  {activeChips.length}
                </span>
              ) : null}
            </button>

            {/* Polished Sort Pill */}
            <div className="relative flex-1 sm:flex-none">
              <select
                aria-label="Sort products"
                value={filters.sort}
                onChange={(e) => pushParams({ sort: e.target.value })}
                className="w-full appearance-none h-10 pl-3.5 pr-9 rounded-full bg-chalk border border-fog font-label text-label-sm text-midnight focus:outline-none focus:ring-2 focus:ring-iris cursor-pointer"
              >
                {SORT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
              <ChevronDown
                size={15}
                strokeWidth={1.75}
                className="text-slate absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Two Columns: Sticky Sidebar + Results */}
      <div className="flex items-start gap-6">
        <aside
          aria-label="Product filters"
          className="hidden lg:block w-[260px] shrink-0 sticky top-24"
        >
          <ExploreFilters
            categories={categories}
            selectedCategory={filters.category}
            minBdt={filters.minPrice}
            maxBdt={filters.maxPrice}
            selectedRating={filters.rating}
            selectedFileType={filters.fileType}
            onUpdate={(patch) => pushParams(patch)}
            onReset={handleResetAll}
          />
        </aside>

        <div className="flex-1 min-w-0 flex flex-col gap-5">
          {/* Active Search + Filter Chips */}
          {hasActiveCriteria ? (
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              {filters.search ? (
                <p className="font-body text-body-sm text-midnight">
                  Results for &lsquo;
                  <span className="bg-volt text-midnight px-1.5 py-0.5 rounded-sm font-semibold">
                    {filters.search}
                  </span>
                  &rsquo;
                </p>
              ) : null}

              <div className="flex flex-wrap items-center gap-2">
                {activeChips.map((chip) => (
                  <button
                    key={chip.key}
                    type="button"
                    onClick={() => pushParams(chip.clear)}
                    className="inline-flex items-center gap-1.5 min-h-9 sm:min-h-8 h-auto py-1 pl-3 pr-2.5 rounded-full bg-snow border border-fog font-label text-label-sm text-midnight hover:bg-chalk cursor-pointer"
                  >
                    <span>{chip.label}</span>
                    <X size={14} strokeWidth={1.75} className="text-slate" aria-hidden="true" />
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          {/* Product Grid or Empty State */}
          {products.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5 items-stretch">
              {products.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          ) : (
            <div className="bg-snow border border-fog rounded-card p-10 flex flex-col items-center justify-center text-center gap-3 shadow-[0_1px_2px_rgba(11,18,32,0.06)]">
              <span className="w-14 h-14 rounded-full bg-lilac text-iris inline-flex items-center justify-center">
                <PackageSearch size={26} strokeWidth={1.75} aria-hidden="true" />
              </span>
              <h2 className="font-h3 text-h3 text-midnight">
                {hasActiveCriteria
                  ? "No matching products found"
                  : "No products published yet"}
              </h2>
              <p className="font-body text-body-sm text-slate max-w-md">
                {hasActiveCriteria
                  ? "Try clearing some filters or searching with another keyword."
                  : "Approved digital assets will appear here as soon as creators publish them."}
              </p>
              {hasActiveCriteria ? (
                <Button type="button" onClick={handleResetAll} className="mt-1">
                  Reset all filters
                </Button>
              ) : null}
            </div>
          )}

          <ProductPagination
            meta={meta}
            onPageChange={(pageNumber) =>
              pushParams({ page: String(pageNumber) }, false)
            }
          />
        </div>
      </div>

      {/* Mobile Filters Drawer */}
      {mobileFiltersOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Filter products"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setMobileFiltersOpen(false);
            }
          }}
          className="fixed inset-0 z-50 bg-midnight/50 flex justify-end lg:hidden"
        >
          <div className="w-full max-w-sm h-full bg-chalk p-4 overflow-y-auto flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <span className="font-h4 text-h4 text-midnight">
                Filter products
              </span>
              <button
                type="button"
                aria-label="Close filters"
                onClick={() => setMobileFiltersOpen(false)}
                className="w-10 h-10 sm:w-9 sm:h-9 rounded-full bg-snow border border-fog inline-flex items-center justify-center text-midnight cursor-pointer"
              >
                <X size={18} strokeWidth={1.75} aria-hidden="true" />
              </button>
            </div>

            <ExploreFilters
              categories={categories}
              selectedCategory={filters.category}
              minBdt={filters.minPrice}
              maxBdt={filters.maxPrice}
              selectedRating={filters.rating}
              selectedFileType={filters.fileType}
              onUpdate={(patch) => {
                setMobileFiltersOpen(false);
                pushParams(patch);
              }}
              onReset={handleResetAll}
            />
          </div>
        </div>
      ) : null}
      </div>
    </main>
  );
}