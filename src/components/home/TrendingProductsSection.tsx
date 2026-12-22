import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Star, TrendingUp } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ROUTES } from "@/constants/domain";
import type { PublicProduct } from "@/lib/api/catalog";
import { formatPaisa } from "@/lib/format";

export function TrendingProductsSection({
  products,
}: {
  products: PublicProduct[];
}) {
  if (products.length === 0) return null;

  return (
    <section
      aria-label="Trending products"
      className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 py-10"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-4 flex flex-col gap-3">
          <span className="inline-flex items-center gap-1.5 self-start h-7 px-3 rounded-full bg-butter border border-fog text-xs font-semibold text-midnight">
            <TrendingUp size={14} strokeWidth={1.75} aria-hidden="true" />
            <span>Popular</span>
          </span>
          <h2 className="font-heading text-h2 text-midnight">Trending now</h2>
          <p className="text-sm text-slate leading-relaxed">
            Top-selling digital assets trusted by designers and developers across PixelMart.
          </p>
          <Link
            href={`${ROUTES.explore}?sort=popular`}
            className={`${buttonVariants({ variant: "outline", size: "sm" })} self-start mt-1`}
          >
            <span>View popular</span>
            <ArrowRight size={15} strokeWidth={1.75} aria-hidden="true" />
          </Link>
        </div>

        <Card className="lg:col-span-8 p-2 sm:p-4 divide-y divide-fog">
          {products.slice(0, 5).map((product, index) => (
            <Link
              key={product._id}
              href={ROUTES.productDetails(product.slug)}
              className="py-3.5 px-2 sm:px-3 flex items-center justify-between gap-3 rounded-input hover:bg-chalk transition-colors"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <span className="w-6 text-sm font-bold text-slate tabular-nums shrink-0">
                  0{index + 1}
                </span>
                <Image
                  src={product.thumbnailUrl}
                  alt={product.title}
                  width={48}
                  height={48}
                  className="w-12 h-12 rounded-thumb object-cover border border-fog bg-chalk shrink-0"
                />
                <div className="flex flex-col min-w-0">
                  <span className="text-sm font-semibold text-midnight truncate">
                    {product.title}
                  </span>
                  <div className="flex items-center gap-2 text-xs text-slate">
                    <span>{product.categoryName}</span>
                    <span>·</span>
                    <span className="inline-flex items-center gap-0.5 tabular-nums">
                      <Star
                        size={12}
                        strokeWidth={1.75}
                        className="text-amber fill-amber"
                        aria-hidden="true"
                      />
                      {product.averageRating > 0
                        ? product.averageRating.toFixed(1)
                        : "New"}
                    </span>
                  </div>
                </div>
              </div>

              <span className="text-sm font-bold text-midnight tabular-nums shrink-0">
                {formatPaisa(product.discountPrice ?? product.price)}
              </span>
            </Link>
          ))}
        </Card>
      </div>
    </section>
  );
}