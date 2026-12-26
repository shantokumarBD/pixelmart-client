import Link from "next/link";
import { ExternalLink, Package, ShoppingBag, Star, Store } from "lucide-react";
import { ProductCard } from "@/components/products/ProductCard";
import { VerifiedSellerBadge } from "@/components/shared/VerifiedSellerBadge";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ROUTES } from "@/constants/domain";
import type { PublicSellerProfileData } from "@/validations/analytics";

interface SellerPublicPreviewCardProps {
  publicProfile: PublicSellerProfileData;
}

export function SellerPublicPreviewCard({
  publicProfile,
}: SellerPublicPreviewCardProps) {
  const { seller, products } = publicProfile;

  return (
    <Card className="p-4 sm:p-6 gap-6">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-fog pb-5">
        <div className="flex flex-col gap-1.5 max-w-2xl min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 h-6 px-2.5 rounded-full bg-mint border border-fog text-xs font-semibold text-midnight">
              <Store size={13} strokeWidth={1.75} aria-hidden="true" />
              <span>Public Storefront</span>
            </span>
            {seller.isVerified ? (
              <VerifiedSellerBadge variant="light" />
            ) : null}
          </div>

          <h2 className="font-heading text-h3 text-midnight">
            {seller.storeName}
          </h2>

          {seller.storeDescription || seller.bio ? (
            <p className="text-sm text-slate leading-relaxed break-words">
              {seller.storeDescription || seller.bio}
            </p>
          ) : null}

          <div className="flex flex-wrap items-center gap-4 pt-1 text-xs font-medium text-midnight tabular-nums">
            <span className="inline-flex items-center gap-1">
              <Package size={14} strokeWidth={1.75} aria-hidden="true" />
              {seller.approvedProductsCount} approved
            </span>
            <span className="inline-flex items-center gap-1">
              <ShoppingBag size={14} strokeWidth={1.75} aria-hidden="true" />
              {seller.totalSales} sales
            </span>
            <span className="inline-flex items-center gap-1">
              <Star
                size={14}
                strokeWidth={1.75}
                className="text-amber fill-amber"
                aria-hidden="true"
              />
              {seller.averageRating > 0 ? seller.averageRating.toFixed(1) : "New"}
            </span>
          </div>
        </div>

        <Link
          href={`/sellers/${seller._id}`}
          className={buttonVariants({ variant: "outline", size: "sm" })}
        >
          <span>Open Public Profile</span>
          <ExternalLink size={14} strokeWidth={1.75} aria-hidden="true" />
        </Link>
      </div>

      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="font-heading text-h4 text-midnight">
            Approved Product Listings ({products.length})
          </h3>
          <Link
            href={ROUTES.sellerProducts}
            className="text-xs font-semibold text-iris hover:underline"
          >
            Manage all products
          </Link>
        </div>

        {products.length === 0 ? (
          <div className="py-8 px-4 rounded-input border border-fog bg-chalk/40 text-center text-sm text-slate">
            No approved products live yet. Submit an asset from Add Product to display it here.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-5">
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
      </div>
    </Card>
  );
}