import Link from "next/link";
import { ArrowRight, Store } from "lucide-react";
import { ProductCard } from "@/components/products/ProductCard";
import { buttonVariants } from "@/components/ui/button";
import { ROUTES } from "@/constants/domain";
import type { PublicProduct } from "@/lib/api/catalog";

export function RecentlyAddedAndSellerBanner({
  recentProducts,
}: {
  recentProducts: PublicProduct[];
}) {
  return (
    <div className="w-full flex flex-col">
      {/* Recently Added */}
      {recentProducts.length > 0 ? (
        <section
          aria-label="Recently added products"
          className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 py-10 flex flex-col gap-6"
        >
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div className="flex flex-col gap-1">
              <span className="font-heading text-eyebrow uppercase text-slate">
                Fresh Releases
              </span>
              <h2 className="font-heading text-h2 text-midnight">
                Recently added
              </h2>
            </div>

            <Link
              href={`${ROUTES.explore}?sort=recent`}
              className="text-sm font-semibold text-iris hover:underline inline-flex items-center gap-1"
            >
              <span>See newest</span>
              <ArrowRight size={15} strokeWidth={1.75} aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {recentProducts.slice(0, 6).map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        </section>
      ) : null}

      {/* Become a Seller Banner */}
      <section
        aria-label="Become a creator on PixelMart"
        className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 pt-4 pb-16"
      >
        <div className="bg-midnight text-snow rounded-[28px] sm:rounded-[36px] p-8 sm:p-12 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex flex-col gap-2.5 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 self-start h-7 px-3 rounded-full bg-volt text-midnight text-xs font-semibold">
              <Store size={14} strokeWidth={1.75} aria-hidden="true" />
              <span>For Creators</span>
            </span>
            <h2 className="font-heading text-3xl sm:text-h1 text-snow">
              Keep 90% of every sale
            </h2>
            <p className="text-sm sm:text-base text-fog leading-relaxed">
              Publish your Figma kits, Next.js templates, source code, and digital graphics on PixelMart. Start selling in minutes.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              href={ROUTES.becomeSeller}
              className={buttonVariants({ variant: "default", size: "lg" })}
            >
              <span>Become a Seller</span>
              <ArrowRight size={18} strokeWidth={2} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}