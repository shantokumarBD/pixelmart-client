import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Star, User } from "lucide-react";
import { MotionCardWrapper } from "@/components/shared/MotionPrimitives";
import type { DigitalFileType } from "@/constants/domain";
import type { PublicProduct } from "@/lib/api/catalog";
import { formatPaisa } from "@/lib/format";

const FILE_TYPE_TINTS: Record<DigitalFileType, string> = {
  FIG: "bg-lilac",
  HTML: "bg-mint",
  ZIP: "bg-sky",
  PDF: "bg-butter",
  EPUB: "bg-butter",
  PSD: "bg-peach",
  AI: "bg-peach",
  SKETCH: "bg-rose",
  MP4: "bg-aqua",
};

export function ProductCard({ product }: { product: PublicProduct }) {
  const tintClass = FILE_TYPE_TINTS[product.fileType] ?? "bg-lilac";
  const hasDiscount =
    product.discountPrice !== null && product.discountPrice < product.price;
  const effectivePrice = hasDiscount
    ? (product.discountPrice as number)
    : product.price;
  const discountPercent = hasDiscount
    ? Math.round(((product.price - effectivePrice) / product.price) * 100)
    : 0;

  return (
    <MotionCardWrapper>
      <article className="group h-full bg-snow border border-fog rounded-card p-5 shadow-[0_1px_2px_rgba(11,18,32,0.06)] flex flex-col justify-between gap-4 transition-shadow duration-micro hover:shadow-[0_18px_40px_-14px_rgba(11,18,32,0.18)]">
        <div className="flex flex-col gap-3.5">
          {/* 4:3 Thumbnail with file badge & pixel-step corner */}
          <Link
            href={`/products/${product.slug}`}
            className={`relative block w-full aspect-[4/3] rounded-thumb ${tintClass} border border-fog overflow-hidden`}
          >
            <Image
              src={product.thumbnailUrl}
              alt={product.title}
              fill
              sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 25vw"
              className="object-cover transition-transform duration-standard group-hover:scale-105"
            />

            <span className="absolute top-3 left-3 inline-flex items-center min-h-6 px-2.5 py-0.5 rounded-full bg-midnight text-snow font-label text-label-sm">
              {product.fileType}
            </span>

            <div
              className="absolute top-0 right-0 flex flex-col items-end pointer-events-none"
              aria-hidden="true"
            >
              <div className="flex">
                <span className="w-2 h-2 bg-snow" />
                <span className="w-2 h-2 bg-snow" />
                <span className="w-2 h-2 bg-snow" />
              </div>
              <div className="flex">
                <span className="w-2 h-2 bg-snow" />
                <span className="w-2 h-2 bg-snow" />
              </div>
              <div className="flex">
                <span className="w-2 h-2 bg-snow" />
              </div>
            </div>
          </Link>

          {/* Category chip + rating */}
          <div className="flex items-center justify-between gap-2">
            <span
              className={`inline-flex items-center min-h-6 px-3 py-0.5 rounded-full ${tintClass} text-midnight font-label text-label-sm truncate`}
            >
              {product.categoryName}
            </span>

            <div className="inline-flex items-center gap-1 font-label text-label-sm text-midnight shrink-0">
              <Star
                size={15}
                strokeWidth={1.75}
                className="text-amber fill-amber"
                aria-hidden="true"
              />
              <span className="tabular-nums">
                {product.averageRating > 0
                  ? product.averageRating.toFixed(1)
                  : "New"}
              </span>
              {product.reviewCount > 0 ? (
                <span className="text-slate tabular-nums">
                  ({product.reviewCount})
                </span>
              ) : null}
            </div>
          </div>

          {/* Title */}
          <h3 className="font-display font-semibold text-[18px] leading-snug text-midnight line-clamp-2 min-h-12">
            <Link
              href={`/products/${product.slug}`}
              className="hover:text-iris transition-colors duration-micro"
            >
              {product.title}
            </Link>
          </h3>

          {/* Seller row */}
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-lilac border border-fog text-iris inline-flex items-center justify-center shrink-0">
              <User size={13} strokeWidth={1.75} aria-hidden="true" />
            </span>
            <span className="font-body text-body-sm text-slate truncate">
              {product.sellerName}
            </span>
          </div>
        </div>

        {/* Price & CTA */}
        <div className="flex flex-col gap-3.5 pt-2.5 border-t border-fog">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-baseline gap-2">
              <span className="font-price font-extrabold text-[22px] leading-tight text-midnight tabular-nums">
                {formatPaisa(effectivePrice)}
              </span>
              {hasDiscount ? (
                <span className="font-price font-medium text-body-sm text-slate line-through tabular-nums">
                  {formatPaisa(product.price)}
                </span>
              ) : null}
            </div>

            {hasDiscount ? (
              <span className="inline-flex items-center min-h-6 px-2.5 py-0.5 rounded-full bg-volt text-on-volt font-label text-label-sm tabular-nums">
                -{discountPercent}%
              </span>
            ) : null}
          </div>

          <Link
            href={`/products/${product.slug}`}
            className="w-full min-h-[44px] px-5 rounded-full bg-snow border border-fog text-midnight font-label text-label-md inline-flex items-center justify-center gap-2 group-hover:bg-midnight group-hover:text-snow group-hover:border-midnight transition-colors duration-micro"
          >
            <span>View Details</span>
            <ArrowRight
              size={17}
              strokeWidth={1.75}
              className="opacity-0 -ml-4 group-hover:opacity-100 group-hover:ml-0 transition-all duration-micro"
              aria-hidden="true"
            />
          </Link>
        </div>
      </article>
    </MotionCardWrapper>
  );
}

export function ProductCardSkeleton() {
  return (
    <div
      aria-label="Loading product card"
      className="h-full bg-snow border border-fog rounded-card p-5 shadow-[0_1px_2px_rgba(11,18,32,0.06)] flex flex-col justify-between gap-4 animate-pulse"
    >
      <div className="flex flex-col gap-3.5">
        <div className="w-full aspect-[4/3] rounded-thumb bg-fog" />
        <div className="flex items-center justify-between gap-2">
          <span className="w-20 h-6 rounded-full bg-fog" />
          <span className="w-14 h-5 rounded-full bg-fog" />
        </div>
        <div className="flex flex-col gap-2 min-h-12">
          <span className="w-full h-5 rounded-sm bg-fog" />
          <span className="w-3/4 h-5 rounded-sm bg-fog" />
        </div>
        <div className="flex items-center gap-2">
          <span className="w-6 h-6 rounded-full bg-fog shrink-0" />
          <span className="w-28 h-4 rounded-sm bg-fog" />
        </div>
      </div>

      <div className="flex flex-col gap-3.5 pt-2.5 border-t border-fog">
        <span className="w-24 h-7 rounded-sm bg-fog" />
        <span className="w-full min-h-[44px] rounded-full bg-fog" />
      </div>
    </div>
  );
}