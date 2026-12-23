import Link from "next/link";
import { ArrowRight, PackageOpen } from "lucide-react";

import { ProductCard } from "@/components/products/ProductCard";
import { Card } from "@/components/ui/card";
import { ROUTES } from "@/constants/domain";
import type { PublicProduct } from "@/lib/api/catalog";

export function FeaturedProductsSection({
  products,
}: {
  products: PublicProduct[];
}) {
  return (
    <section
      aria-label="Featured products"
      className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 py-10 flex flex-col gap-6"
    >
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex flex-col gap-1.5">
          <div className="inline-flex items-center gap-2">
            <span className="w-2 h-2 bg-volt shrink-0" aria-hidden="true" />
            <span className="font-eyebrow text-eyebrow uppercase text-midnight">
              Featured
            </span>
          </div>
          <h2 className="font-h2 text-2xl sm:text-h2 text-midnight">
            Hand-picked this week
          </h2>
        </div>

        <Link
          href={ROUTES.explore}
          className="font-label text-label-md text-iris hover:underline inline-flex items-center gap-1"
        >
          <span>Explore all</span>
          <ArrowRight size={15} strokeWidth={1.75} aria-hidden="true" />
        </Link>
      </div>

      {products.length === 0 ? (
        <Card className="p-10 items-center text-center gap-2">
          <PackageOpen
            size={28}
            strokeWidth={1.75}
            className="text-slate"
            aria-hidden="true"
          />
          <p className="text-sm font-semibold text-midnight">
            No approved products published yet
          </p>
          <p className="text-xs text-slate">
            Approved digital products from sellers will appear here automatically.
          </p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {products.slice(0, 6).map((product, index) => (
            <ProductCard
              key={product._id}
              product={product}
              staggerIndex={index}
            />
          ))}
        </div>
      )}
    </section>
  );
}