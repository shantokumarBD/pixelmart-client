import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Flame } from "lucide-react";
import { PerspectiveStage } from "@/components/motion/PerspectiveStage";
import { SpotlightCard } from "@/components/motion/SpotlightCard";
import { buttonVariants } from "@/components/ui/button";
import { ROUTES } from "@/constants/domain";
import type { PublicProduct } from "@/lib/api/catalog";
import { formatPaisa } from "@/lib/format";

function DealCard({ product }: { product: PublicProduct }) {
  const effectivePrice = product.discountPrice ?? product.price;
  const savings = Math.max(0, product.price - effectivePrice);
  const discountPct =
    product.price > 0 ? Math.round((savings / product.price) * 100) : 0;

  return (
    <Link href={ROUTES.productDetails(product.slug)} className="block">
      <SpotlightCard
        borderTone="mint"
        innerClassName="p-4 flex flex-col gap-3.5"
      >
        <div className="relative aspect-[4/3] w-full rounded-thumb bg-lilac border border-fog overflow-hidden">
          <Image
            src={product.thumbnailUrl}
            alt={product.title}
            fill
            sizes="(max-width: 768px) 100vw, 380px"
            className="object-cover transition-transform duration-standard group-hover:scale-105"
          />
          {discountPct > 0 ? (
            <span className="absolute top-3 right-3 z-10 inline-flex items-center h-7 px-3 rounded-full bg-volt text-on-volt font-label text-label-sm tabular-nums shadow-sm -rotate-2">
              -{discountPct}% OFF
            </span>
          ) : null}
        </div>

        <div className="flex flex-col gap-1">
          <span className="font-caption text-caption text-slate truncate">
            {product.categoryName}
          </span>
          <h3 className="font-heading text-h4 text-midnight truncate group-hover:text-iris transition-colors">
            {product.title}
          </h3>
        </div>

        <div className="flex flex-wrap items-baseline justify-between gap-2 tabular-nums">
          <div className="flex flex-wrap items-baseline gap-2">
            <span className="font-body text-body-sm text-slate line-through">
              {formatPaisa(product.price)}
            </span>
            <span className="font-price text-price-md text-midnight font-extrabold">
              {formatPaisa(effectivePrice)}
            </span>
          </div>

          {savings > 0 ? (
            <span className="inline-flex items-center h-6 px-2.5 rounded-full bg-mint text-midnight font-label text-label-sm shrink-0 whitespace-nowrap">
              Save {formatPaisa(savings)}
            </span>
          ) : null}
        </div>
      </SpotlightCard>
    </Link>
  );
}

export function CreatorDealsSection({
  products,
}: {
  products: PublicProduct[];
}) {
  const deals = products
    .filter(
      (item) => item.discountPrice !== null && item.discountPrice < item.price
    )
    .slice(0, 4);

  if (deals.length === 0) {
    return null;
  }

  const leftDeals = deals.filter((_, index) => index % 2 === 0);
  const rightDeals = deals.filter((_, index) => index % 2 === 1);

  return (
    <section
      aria-label="Limited-time creator deals"
      className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 py-12 lg:py-16"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
        {/* Left Sticky Header */}
        <div className="lg:col-span-4 lg:sticky lg:top-24 flex flex-col gap-4">
          <span className="inline-flex items-center gap-1.5 h-7 px-3 rounded-full bg-peach text-midnight font-label text-label-sm w-fit">
            <Flame size={15} strokeWidth={1.75} aria-hidden="true" />
            <span>Hot Drops</span>
          </span>

          <h2 className="font-heading text-h2 sm:text-h1 text-midnight">
            Limited-time creator deals
          </h2>

          <p className="font-body text-body-sm sm:text-body text-slate">
            Curated studio kits and production templates at special creator discounts—grab them before prices reset.
          </p>

          <div className="pt-1">
            <Link
              href={ROUTES.explore}
              className={buttonVariants({ variant: "secondary", size: "default" })}
            >
              <span>View all deals</span>
              <ArrowRight size={17} strokeWidth={1.75} aria-hidden="true" />
            </Link>
          </div>
        </div>

        {/* Right Dual-Column Asymmetric Grid inside 3D Perspective Stage */}
        <div className="lg:col-span-8">
          <PerspectiveStage
            leftColumn={leftDeals.map((product) => (
              <DealCard key={product._id} product={product} />
            ))}
            rightColumn={rightDeals.map((product) => (
              <DealCard key={product._id} product={product} />
            ))}
          />
        </div>
      </div>
    </section>
  );
}