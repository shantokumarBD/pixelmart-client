"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, useTransform, type MotionValue } from "motion/react";
import { ArrowLeft, ArrowRight, Heart, Star } from "lucide-react";
import { useToast } from "@/components/shared/ToastProvider";
import { Button, buttonVariants } from "@/components/ui/button";
import { useWishlist } from "@/components/wishlist/WishlistProvider";
import { ROUTES, type DigitalFileType } from "@/constants/domain";
import type { PublicProduct } from "@/lib/api/catalog";
import { authClient } from "@/lib/auth/auth-client";
import { formatPaisa } from "@/lib/format";
import { SPRING_UI } from "@/lib/motion";

export const DECK_FILE_TINTS: Record<DigitalFileType, string> = {
  FIG: "bg-lilac/70",
  HTML: "bg-mint/70",
  ZIP: "bg-sky/70",
  PDF: "bg-butter/70",
  EPUB: "bg-butter/70",
  PSD: "bg-peach/70",
  AI: "bg-peach/70",
  SKETCH: "bg-rose/70",
  MP4: "bg-aqua/70",
};

interface SessionUser {
  id?: string;
  role?: string | null;
}

interface FeaturedDeckCardProps {
  product: PublicProduct;
  total: number;
  dragX: MotionValue<number>;
  prefersReducedMotion: boolean;
  onDragStart: () => void;
  onDragEnd: () => void;
  onSwipeNext: () => void;
  onSwipePrev: () => void;
}

export function FeaturedDeckCard({
  product,
  total,
  dragX,
  prefersReducedMotion,
  onDragStart,
  onDragEnd,
  onSwipeNext,
  onSwipePrev,
}: FeaturedDeckCardProps) {
  const router = useRouter();
  const { showToast } = useToast();
  const { isWishlisted, toggleWishlist } = useWishlist();
  const { data: session } = authClient.useSession();

  const user = session?.user as SessionUser | undefined;
  const wishlisted = isWishlisted(product._id);
  const canDrag = total > 1 && !prefersReducedMotion;

  const cardRotate = useTransform(dragX, [-180, 0, 180], [-5, 0, 5]);
  const nextPillOpacity = useTransform(dragX, [-90, -24], [1, 0]);
  const prevPillOpacity = useTransform(dragX, [24, 90], [0, 1]);

  const hasDiscount =
    product.discountPrice !== null && product.discountPrice < product.price;
  const effectivePrice = hasDiscount
    ? (product.discountPrice as number)
    : product.price;
  const discountPercent = hasDiscount
    ? Math.round(((product.price - effectivePrice) / product.price) * 100)
    : 0;

  const frameTint = DECK_FILE_TINTS[product.fileType] ?? "bg-butter/70";
  const sellerInitial = product.sellerName.trim().charAt(0).toUpperCase() || "P";

  function handleQuickWishlist(): void {
    if (!user) {
      router.push(
        `${ROUTES.login}?callbackUrl=${encodeURIComponent(
          ROUTES.productDetails(product.slug)
        )}`
      );
      return;
    }

    if (user.role !== "BUYER") {
      showToast({
        title: "Buyer account required",
        description: "Only buyer accounts can save items to a wishlist.",
        tone: "warning",
      });
      return;
    }

    void toggleWishlist(product._id, product.title);
  }

  return (
    <motion.article
      key={product._id}
      style={{
        x: canDrag ? dragX : 0,
        rotate: canDrag ? cardRotate : 0,
      }}
      initial={prefersReducedMotion ? false : { opacity: 0.92, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={SPRING_UI}
      drag={canDrag ? "x" : false}
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.36}
      onDragStart={onDragStart}
      onDragEnd={(_event, info) => {
        onDragEnd();
        if (info.offset.x < -55) {
          onSwipeNext();
        } else if (info.offset.x > 55) {
          onSwipePrev();
        }
        dragX.set(0);
      }}
      className={`group/deck relative z-30 w-full max-w-[760px] rounded-card border border-fog bg-snow p-3.5 sm:p-5 shadow-[0_24px_56px_-18px_rgba(11,18,32,0.16)] transition-all duration-standard select-none will-change-transform ${
        canDrag ? "cursor-grab active:cursor-grabbing" : ""
      } ${
        prefersReducedMotion
          ? "hover:border-volt"
          : "hover:-translate-y-1 hover:border-volt hover:shadow-[0_28px_64px_-16px_rgba(11,18,32,0.22),0_0_0_3px_rgba(200,242,61,0.45)]"
      }`}
    >
      {/* Mid-drag Next / Previous indicators */}
      {canDrag ? (
        <>
          <motion.span
            style={{ opacity: nextPillOpacity }}
            aria-hidden="true"
            className="pointer-events-none absolute top-4 right-4 z-30 inline-flex items-center gap-1.5 h-8 px-3.5 rounded-full bg-lilac border border-fog text-midnight font-label text-label-sm shadow-[0_6px_16px_-6px_rgba(11,18,32,0.16)]"
          >
            <span>Next</span>
            <ArrowRight size={15} strokeWidth={2} />
          </motion.span>
          <motion.span
            style={{ opacity: prevPillOpacity }}
            aria-hidden="true"
            className="pointer-events-none absolute top-4 left-4 z-30 inline-flex items-center gap-1.5 h-8 px-3.5 rounded-full bg-volt border border-fog text-on-volt font-label text-label-sm shadow-[0_6px_16px_-6px_rgba(11,18,32,0.16)]"
          >
            <ArrowLeft size={15} strokeWidth={2} />
            <span>Previous</span>
          </motion.span>
        </>
      ) : null}

      <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5 sm:gap-4 md:gap-6 items-stretch">
        {/* Pastel Thumbnail Frame */}
        <div
          className={`md:col-span-5 rounded-thumb ${frameTint} border border-fog p-2 sm:p-2.5 flex items-center justify-center`}
        >
          <div className="relative w-full aspect-[4/3] rounded-input overflow-hidden bg-snow border border-fog">
            <Image
              src={product.thumbnailUrl}
              alt={product.title}
              fill
              sizes="(max-width: 768px) 92vw, 320px"
              className={`object-cover pointer-events-none transition-transform duration-expressive ${
                prefersReducedMotion ? "" : "group-hover/deck:scale-[1.05]"
              }`}
            />
            <span className="absolute top-2.5 left-2.5 inline-flex items-center h-6 px-2.5 rounded-full bg-snow/95 border border-fog font-label text-label-sm text-midnight">
              {product.categoryName}
            </span>
            {hasDiscount && discountPercent > 0 ? (
              <span className="absolute top-2.5 right-2.5 inline-flex items-center h-6 px-2.5 rounded-full bg-volt text-on-volt font-label text-label-sm tabular-nums">
                -{discountPercent}%
              </span>
            ) : null}
          </div>
        </div>

        {/* Rich Asset Metadata & Actions */}
        <div className="md:col-span-7 flex flex-col justify-between gap-3 py-0.5 min-w-0">
          <div className="flex flex-col gap-2 sm:gap-2.5 min-w-0">
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              <span className="inline-flex items-center h-6 px-2.5 rounded-full bg-chalk border border-fog font-label text-label-sm text-midnight">
                {product.fileType}
              </span>
              <span className="inline-flex items-center gap-1 h-6 px-2.5 rounded-full bg-chalk border border-fog font-label text-label-sm text-midnight tabular-nums">
                <Star
                  size={14}
                  strokeWidth={1.75}
                  className="text-amber fill-amber"
                  aria-hidden="true"
                />
                {product.averageRating > 0
                  ? `${product.averageRating.toFixed(1)} · ${product.reviewCount} review${product.reviewCount === 1 ? "" : "s"}`
                  : "New"}
              </span>
              <span className="inline-flex items-center h-6 px-2.5 rounded-full bg-mint/70 border border-fog font-label text-label-sm text-midnight tabular-nums">
                {product.totalSales} {product.totalSales === 1 ? "sale" : "sales"}
              </span>
            </div>

            <h3 className="font-heading text-base sm:text-h3 text-midnight leading-snug line-clamp-2">
              {product.title}
            </h3>

            <Link
              href={ROUTES.sellerProfile(product.sellerId)}
              onPointerDownCapture={(event) => event.stopPropagation()}
              className="inline-flex items-center gap-2 w-fit max-w-full group/seller"
            >
              <span className="w-5 h-5 rounded-full bg-lilac border border-fog inline-flex items-center justify-center font-label text-[10px] font-bold text-midnight shrink-0">
                {sellerInitial}
              </span>
              <span className="font-body text-body-sm text-slate truncate group-hover/seller:text-midnight group-hover/seller:underline transition-colors">
                by {product.sellerName}
              </span>
            </Link>

            {product.shortDescription ? (
              <p className="hidden sm:line-clamp-2 font-body text-body-sm text-slate">
                {product.shortDescription}
              </p>
            ) : null}

            {product.tags.length > 0 ? (
              <div className="hidden sm:flex flex-wrap items-center gap-1.5">
                {product.tags.slice(0, 3).map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center h-6 px-2.5 rounded-full bg-chalk border border-fog font-caption text-caption text-slate"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            ) : null}
          </div>

          {/* Bottom Price + Wishlist + Inspect CTA Bar */}
          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2.5 pt-3 border-t border-fog">
            <div className="flex flex-wrap items-baseline gap-2 tabular-nums min-w-0">
              <span className="font-price font-extrabold text-lg sm:text-price-lg text-midnight">
                {formatPaisa(effectivePrice)}
              </span>
              {hasDiscount ? (
                <span className="font-body text-xs sm:text-body-sm text-slate line-through">
                  {formatPaisa(product.price)}
                </span>
              ) : null}
            </div>

            <div
              className="flex items-center gap-2 shrink-0"
              onPointerDownCapture={(event) => event.stopPropagation()}
            >
              <Button
                type="button"
                variant="outline"
                size="icon"
                aria-label={wishlisted ? "Remove from wishlist" : "Save to wishlist"}
                onClick={handleQuickWishlist}
                className={`size-9 sm:size-10 rounded-full ${
                  wishlisted
                    ? "bg-error-tint border-error/30 text-error hover:bg-error-tint hover:border-error/50"
                    : "bg-chalk border-fog text-midnight"
                }`}
              >
                <Heart
                  size={17}
                  strokeWidth={1.9}
                  className={wishlisted ? "fill-error text-error" : ""}
                  aria-hidden="true"
                />
              </Button>

              <Link
                href={ROUTES.productDetails(product.slug)}
                className={buttonVariants({
                  variant: "secondary",
                  className:
                    "h-9 sm:h-10 px-3.5 sm:px-5 text-xs sm:text-sm group-hover/deck:bg-volt group-hover/deck:text-midnight group-hover/deck:shadow-[0_6px_16px_-6px_rgba(11,18,32,0.2)]",
                })}
              >
                <span className="sm:hidden">Inspect</span>
                <span className="hidden sm:inline">Inspect Asset</span>
                <ArrowRight
                  size={16}
                  strokeWidth={1.9}
                  className="transition-transform duration-micro group-hover/deck:translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </motion.article>
  );
}