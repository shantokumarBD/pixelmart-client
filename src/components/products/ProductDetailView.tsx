"use client";

import { useState } from "react";
import Link from "next/link";
import { CheckCircle2, ChevronRight } from "lucide-react";
import { ProductGallery } from "@/components/products/ProductGallery";
import { ProductPurchasePanel } from "@/components/products/ProductPurchasePanel";
import { ProductReviewsSection } from "@/components/products/ProductReviewsSection";
import type { ProductDetail } from "@/lib/api/catalog";
import { formatDate, formatFileSize } from "@/lib/format";

type DetailTab = "description" | "details" | "reviews";

export function ProductDetailView({ product }: { product: ProductDetail }) {
  const [activeTab, setActiveTab] = useState<DetailTab>("description");
  const lastUpdatedValue = product.lastUpdatedAt ?? product.updatedAt;

  return (
    <main className="w-full px-4 sm:px-6 pt-5 pb-16">
      <div className="max-w-[1120px] mx-auto flex flex-col gap-8">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-1.5 font-body text-body-sm text-slate"
        >
          <Link
            href="/"
            className="hover:text-iris transition-colors duration-micro"
          >
            Home
          </Link>
          <ChevronRight size={15} strokeWidth={1.75} aria-hidden="true" />
          <Link
            href="/explore-products"
            className="hover:text-iris transition-colors duration-micro"
          >
            Explore
          </Link>
          <ChevronRight size={15} strokeWidth={1.75} aria-hidden="true" />
          <Link
            href={`/explore-products?category=${encodeURIComponent(product.categoryId)}`}
            className="hover:text-iris transition-colors duration-micro"
          >
            {product.categoryName}
          </Link>
          <ChevronRight size={15} strokeWidth={1.75} aria-hidden="true" />
          <span className="text-midnight font-medium truncate max-w-[200px] sm:max-w-[260px]">
            {product.title}
          </span>
        </nav>

        {/* Top Split: Left 60% Gallery + Right 40% Purchase Panel */}
        <section
          aria-label="Product overview"
          className="flex flex-col lg:flex-row items-start gap-8"
        >
          <div className="w-full lg:w-[60%] min-w-0">
            <ProductGallery
              title={product.title}
              thumbnailUrl={product.thumbnailUrl}
              previewUrls={product.previewUrls}
              fileType={product.fileType}
            />
          </div>

          <aside
            aria-label="Purchase and product details"
            className="w-full lg:w-[40%] shrink-0 lg:sticky lg:top-24"
          >
            <ProductPurchasePanel product={product} />
          </aside>
        </section>

        {/* Tabs Section: Description | Details | Reviews */}
        <section
          aria-label="Product information tabs"
          className="flex flex-col gap-6 pt-2"
        >
          <div
            role="tablist"
            aria-label="Product tabs"
            className="flex items-center gap-5 sm:gap-8 overflow-x-auto border-b border-fog"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "description"}
              onClick={() => setActiveTab("description")}
              className={`pb-3.5 min-h-11 font-h4 text-base sm:text-h4 border-b-2 -mb-px whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-micro ${
                activeTab === "description"
                  ? "border-midnight text-midnight"
                  : "border-transparent text-slate hover:text-midnight"
              }`}
            >
              Description
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "details"}
              onClick={() => setActiveTab("details")}
              className={`pb-3.5 min-h-11 font-h4 text-base sm:text-h4 border-b-2 -mb-px whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-micro ${
                activeTab === "details"
                  ? "border-midnight text-midnight"
                  : "border-transparent text-slate hover:text-midnight"
              }`}
            >
              Details
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "reviews"}
              onClick={() => setActiveTab("reviews")}
              className={`pb-3.5 min-h-11 font-h4 text-base sm:text-h4 border-b-2 -mb-px whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-micro ${
                activeTab === "reviews"
                  ? "border-midnight text-midnight"
                  : "border-transparent text-slate hover:text-midnight"
              }`}
            >
              Reviews{" "}
              <span className="font-label text-label-sm text-slate tabular-nums ml-1">
                ({product.reviewCount})
              </span>
            </button>
          </div>

          {activeTab === "description" ? (
            <div className="bg-snow border border-fog rounded-card p-5 sm:p-8 shadow-[0_1px_2px_rgba(11,18,32,0.06)] flex flex-col gap-6">
              <p className="font-body text-base sm:text-h4 text-midnight leading-relaxed max-w-3xl break-words">
                {product.shortDescription}
              </p>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 pt-4 border-t border-fog">
                <div className="md:col-span-7 min-w-0 font-body text-body text-slate leading-relaxed whitespace-pre-line break-words">
                  {product.fullDescription}
                </div>

                <div className="md:col-span-5 bg-chalk border border-fog rounded-card p-5 flex flex-col gap-3 self-start">
                  <h2 className="font-eyebrow text-eyebrow uppercase text-midnight">
                    Included with download
                  </h2>
                  <ul className="flex flex-col gap-2.5 text-body-sm text-midnight">
                    <li className="flex items-center gap-2">
                      <CheckCircle2
                        size={17}
                        strokeWidth={1.75}
                        className="text-volt-deep shrink-0"
                        aria-hidden="true"
                      />
                      <span>Original {product.fileType} digital package</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2
                        size={17}
                        strokeWidth={1.75}
                        className="text-volt-deep shrink-0"
                        aria-hidden="true"
                      />
                      <span>
                        File size: {formatFileSize(product.fileSizeBytes)}
                      </span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2
                        size={17}
                        strokeWidth={1.75}
                        className="text-volt-deep shrink-0"
                        aria-hidden="true"
                      />
                      <span>Instant access from Buyer Dashboard</span>
                    </li>
                  </ul>

                  {product.updateNote ? (
                    <div className="mt-2 pt-3 border-t border-fog flex flex-col gap-1">
                      <span className="font-label text-label-sm text-midnight">
                        Release v{product.version ?? "1.0.0"} update note
                      </span>
                      <p className="font-body text-body-sm text-slate break-words">
                        {product.updateNote}
                      </p>
                    </div>
                  ) : null}
                </div>
              </div>
            </div>
          ) : null}

          {activeTab === "details" ? (
            <div className="bg-snow border border-fog rounded-card p-5 sm:p-8 shadow-[0_1px_2px_rgba(11,18,32,0.06)] grid grid-cols-1 sm:grid-cols-3 gap-6">
              <div className="flex flex-col gap-1">
                <span className="font-caption text-caption text-slate">
                  Category
                </span>
                <span className="font-label text-label-md text-midnight">
                  {product.categoryName}
                </span>
              </div>
              <div className="flex flex-col gap-1">
                <span className="font-caption text-caption text-slate">
                  File format
                </span>
                <span className="font-label text-label-md text-midnight">
                  {product.fileType} ({formatFileSize(product.fileSizeBytes)})
                </span>
              </div>
              <div className="flex flex-col gap-1">
                <span className="font-caption text-caption text-slate">
                  Version
                </span>
                <span className="font-label text-label-md text-midnight tabular-nums">
                  v{product.version ?? "1.0.0"}
                </span>
              </div>
              <div className="flex flex-col gap-1">
                <span className="font-caption text-caption text-slate">
                  Total sales
                </span>
                <span className="font-label text-label-md text-midnight tabular-nums">
                  {product.totalSales}
                </span>
              </div>
              <div className="flex flex-col gap-1">
                <span className="font-caption text-caption text-slate">
                  Published
                </span>
                <span className="font-label text-label-md text-midnight tabular-nums">
                  {formatDate(product.createdAt)}
                </span>
              </div>
              <div className="flex flex-col gap-1">
                <span className="font-caption text-caption text-slate">
                  Last updated
                </span>
                <span className="font-label text-label-md text-midnight tabular-nums">
                  {formatDate(lastUpdatedValue)}
                </span>
              </div>
            </div>
          ) : null}

          {activeTab === "reviews" ? (
            <ProductReviewsSection
              productId={product._id}
              productTitle={product.title}
              sellerId={product.sellerId}
              averageRating={product.averageRating}
              reviewCount={product.reviewCount}
            />
          ) : null}
        </section>
      </div>
    </main>
  );
}