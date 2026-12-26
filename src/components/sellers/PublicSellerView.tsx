import Image from "next/image";
import Link from "next/link";
import {
  Calendar,
  ExternalLink,
  Package,
  ShoppingBag,
  Star,
  Store,
  User,
} from "lucide-react";
import { ProductCard } from "@/components/products/ProductCard";
import { VerifiedSellerBadge } from "@/components/shared/VerifiedSellerBadge";
import { Card } from "@/components/ui/card";
import { ROUTES } from "@/constants/domain";
import { formatDate } from "@/lib/format";
import type { PublicSellerProfileData } from "@/validations/analytics";

export function PublicSellerView({ data }: { data: PublicSellerProfileData }) {
  const { seller, products } = data;

  return (
    <main className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-10 pt-6 pb-20 flex flex-col gap-8">
      {/* Hero Banner + Overlapping Volt Avatar */}
      <section aria-label="Seller profile header" className="flex flex-col">
        <div className="relative w-full h-44 sm:h-60 rounded-card bg-midnight overflow-hidden border border-fog">
          <div
            className="absolute inset-0 opacity-20"
            style={{
              backgroundImage:
                "radial-gradient(#C8F23D 1.5px, transparent 1.5px)",
              backgroundSize: "24px 24px",
            }}
            aria-hidden="true"
          />
        </div>

        <div className="px-3 sm:px-8 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="flex flex-col sm:flex-row sm:items-start gap-4 sm:gap-5">
            <div className="relative -mt-12 sm:-mt-14 shrink-0 z-10">
              <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full p-1 bg-volt shadow-md">
                {seller.image ? (
                  <Image
                    src={seller.image}
                    alt={seller.storeName}
                    width={112}
                    height={112}
                    className="w-full h-full rounded-full object-cover border-2 border-snow"
                  />
                ) : (
                  <div className="w-full h-full rounded-full bg-lilac border-2 border-snow flex items-center justify-center">
                    <User
                      size={36}
                      strokeWidth={1.75}
                      className="text-iris"
                      aria-hidden="true"
                    />
                  </div>
                )}
              </div>
            </div>

            <div className="pt-1 sm:pt-4 flex flex-col gap-2 max-w-xl min-w-0">
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="font-heading text-h2 sm:text-h1 text-midnight">
                  {seller.storeName}
                </h1>
                <span className="inline-flex items-center gap-1.5 h-7 px-3 rounded-full bg-mint border border-fog text-xs font-semibold text-midnight">
                  <Store size={14} strokeWidth={1.75} aria-hidden="true" />
                  <span>Creator</span>
                </span>
                {seller.isVerified ? (
                  <VerifiedSellerBadge variant="light" />
                ) : null}
              </div>

              {seller.storeDescription || seller.bio ? (
                <p className="text-sm text-slate leading-relaxed break-words">
                  {seller.storeDescription || seller.bio}
                </p>
              ) : null}

              <div className="flex flex-wrap items-center gap-4 text-xs text-slate pt-1">
                <span className="inline-flex items-center gap-1.5">
                  <Calendar size={14} strokeWidth={1.75} aria-hidden="true" />
                  <span>Joined {formatDate(seller.joinedAt)}</span>
                </span>
                {seller.portfolioUrl ? (
                  <a
                    href={seller.portfolioUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-semibold text-iris hover:underline"
                  >
                    <span>Portfolio</span>
                    <ExternalLink
                      size={13}
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                  </a>
                ) : null}
              </div>
            </div>
          </div>

          {/* Summary Stat Chips */}
          <div className="grid grid-cols-3 gap-2 sm:gap-3 w-full md:w-auto shrink-0">
            <Card className="px-2 sm:px-4 py-2.5 sm:py-3 gap-0.5 text-center">
              <span className="font-heading text-base sm:text-lg font-bold text-midnight tabular-nums flex items-center justify-center gap-1">
                <Package
                  size={14}
                  strokeWidth={1.75}
                  className="shrink-0"
                  aria-hidden="true"
                />
                {seller.approvedProductsCount}
              </span>
              <span className="text-[11px] text-slate">Products</span>
            </Card>
            <Card className="px-2 sm:px-4 py-2.5 sm:py-3 gap-0.5 text-center">
              <span className="font-heading text-base sm:text-lg font-bold text-midnight tabular-nums flex items-center justify-center gap-1">
                <ShoppingBag
                  size={14}
                  strokeWidth={1.75}
                  className="shrink-0"
                  aria-hidden="true"
                />
                {seller.totalSales}
              </span>
              <span className="text-[11px] text-slate">Sales</span>
            </Card>
            <Card className="px-2 sm:px-4 py-2.5 sm:py-3 gap-0.5 text-center">
              <span className="font-heading text-base sm:text-lg font-bold text-midnight tabular-nums flex items-center justify-center gap-1">
                <Star
                  size={14}
                  strokeWidth={1.75}
                  className="text-amber fill-amber shrink-0"
                  aria-hidden="true"
                />
                {seller.averageRating > 0
                  ? seller.averageRating.toFixed(1)
                  : "New"}
              </span>
              <span className="text-[11px] text-slate">Rating</span>
            </Card>
          </div>
        </div>
      </section>

      {/* Approved Catalog Grid */}
      <section aria-label="Creator products" className="flex flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-heading text-h3 text-midnight">
            Published Digital Assets ({products.length})
          </h2>
          <Link
            href={ROUTES.explore}
            className="text-sm font-semibold text-iris hover:underline"
          >
            Explore all marketplace
          </Link>
        </div>

        {products.length === 0 ? (
          <Card className="p-10 text-center items-center gap-2">
            <h3 className="font-heading text-h4 text-midnight">
              No published products yet
            </h3>
            <p className="text-sm text-slate">
              Check back soon for new releases from {seller.storeName}.
            </p>
          </Card>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {products.map((product) => (
              <ProductCard
                key={product._id}
                product={{
                  ...product,
                  fullDescription: "",
                  previewUrls: [],
                  fileSizeBytes: 0,
                  tags: [],
                }}
              />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}