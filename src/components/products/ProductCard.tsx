"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowRight,
  Check,
  Heart,
  ShoppingCart,
  Star,
  User,
} from "lucide-react";
import { toggleWishlistAction } from "@/actions/wishlist";
import { useCart } from "@/components/cart/CartProvider";
import { TiltCard } from "@/components/motion/TiltCard";
import { useToast } from "@/components/shared/ToastProvider";
import { ROUTES, type DigitalFileType } from "@/constants/domain";
import type { PublicProduct } from "@/lib/api/catalog";
import { authClient } from "@/lib/auth/auth-client";
import { formatFileSize, formatPaisa } from "@/lib/format";
import { DURATION, EASE_PIXEL } from "@/lib/motion";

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

interface SessionUser {
  id?: string;
  role?: string | null;
}

interface ProductCardProps {
  product: PublicProduct;
  staggerIndex?: number;
  initialWishlisted?: boolean;
}

export function ProductCard({
  product,
  staggerIndex = 0,
  initialWishlisted = false,
}: ProductCardProps) {
  const router = useRouter();
  const prefersReducedMotion = useReducedMotion();
  const { showToast } = useToast();
  const { items, addItem } = useCart();
  const { data: session } = authClient.useSession();

  const [wishlisted, setWishlisted] = useState(initialWishlisted);
  const [wishlistBusy, setWishlistBusy] = useState(false);
  const [justAdded, setJustAdded] = useState(false);

  const user = session?.user as SessionUser | undefined;
  const isInCart = items.some((item) => item.productId === product._id);
  const isOwnProduct = user?.id === product.sellerId;
  const isRestrictedRole = user?.role === "SELLER" || user?.role === "ADMIN";

  const tintClass = FILE_TYPE_TINTS[product.fileType] ?? "bg-lilac";
  const hasDiscount =
    product.discountPrice !== null && product.discountPrice < product.price;
  const effectivePrice = hasDiscount
    ? (product.discountPrice as number)
    : product.price;
  const discountPercent = hasDiscount
    ? Math.round(((product.price - effectivePrice) / product.price) * 100)
    : 0;

  useEffect(() => {
    if (!justAdded) return;
    const timer = window.setTimeout(() => setJustAdded(false), 900);
    return () => window.clearTimeout(timer);
  }, [justAdded]);

  function handleQuickCart(): void {
    if (isOwnProduct) {
      showToast({
        title: "Your own product",
        description: "You cannot purchase your own product.",
        tone: "warning",
      });
      return;
    }

    if (isRestrictedRole) {
      showToast({
        title: "Buyer account required",
        description: "Only buyer accounts can add products to cart.",
        tone: "warning",
      });
      return;
    }

    if (isInCart) {
      showToast({
        title: "Already in cart",
        description: `${product.title} is already in your shopping cart.`,
        tone: "info",
      });
      return;
    }

    addItem({
      productId: product._id,
      slug: product.slug,
      title: product.title,
      sellerName: product.sellerName,
      thumbnailUrl: product.thumbnailUrl,
      fileType: product.fileType,
      regularPrice: product.price,
      unitPrice: effectivePrice,
    });
    setJustAdded(true);
    showToast({
      title: "Added to cart",
      description: `${product.title} · ${formatPaisa(effectivePrice)}`,
      tone: "success",
    });
  }

  async function handleQuickWishlist(): Promise<void> {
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

    if (wishlistBusy) return;
    setWishlistBusy(true);

    try {
      const res = await toggleWishlistAction(product._id, wishlisted);
      if (!res.success) {
        showToast({
          title: "Wishlist update failed",
          description: res.message,
          tone: "error",
        });
        return;
      }

      const nextSaved = res.wishlist.includes(product._id);
      setWishlisted(nextSaved);
      showToast({
        title: nextSaved ? "Saved to wishlist" : "Removed from wishlist",
        description: product.title,
        tone: nextSaved ? "success" : "info",
      });
    } finally {
      setWishlistBusy(false);
    }
  }

  return (
    <TiltCard staggerIndex={staggerIndex}>
      <article className="group h-full bg-snow border border-fog rounded-card p-5 shadow-[0_1px_2px_rgba(11,18,32,0.06)] flex flex-col justify-between gap-4 transition-shadow duration-standard hover:shadow-[0_20px_44px_-14px_rgba(11,18,32,0.2)]">
        <div className="flex flex-col gap-3.5">
          {/* 4:3 Thumbnail with 6% zoom, pixel corner & frosted quick-view panel */}
          <div
            className={`relative w-full aspect-[4/3] rounded-thumb ${tintClass} border border-fog overflow-hidden`}
          >
            <Link
              href={ROUTES.productDetails(product.slug)}
              className="relative block w-full h-full"
            >
              <Image
                src={product.thumbnailUrl}
                alt={product.title}
                fill
                sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 25vw"
                className="object-cover transition-transform duration-standard group-hover:scale-[1.06]"
              />
            </Link>

            <span className="pointer-events-none absolute top-3 left-3 inline-flex items-center min-h-6 px-2.5 py-0.5 rounded-full bg-midnight text-snow font-label text-label-sm">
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

            {/* Translucent 70% frosted slide-up quick-action panel */}
            <div className="absolute inset-x-0 bottom-0 z-10 px-3 py-2 bg-snow/75 backdrop-blur-md border-t border-fog flex items-center justify-between gap-2 transition-all duration-standard lg:translate-y-full lg:opacity-0 lg:group-hover:translate-y-0 lg:group-hover:opacity-100 lg:group-focus-within:translate-y-0 lg:group-focus-within:opacity-100">
              <div className="flex items-center gap-1.5 min-w-0">
                {product.tags[0] ? (
                  <span className="inline-flex items-center h-5 px-2 rounded-full bg-snow border border-fog font-caption text-[11px] text-midnight truncate max-w-[90px]">
                    {product.tags[0]}
                  </span>
                ) : null}
                <span className="font-caption text-[11px] text-midnight tabular-nums shrink-0">
                  {formatFileSize(product.fileSizeBytes)}
                </span>
              </div>

              <div className="relative flex items-center gap-1.5 shrink-0">
                {/* Flying lime squares feedback */}
                <AnimatePresence>
                  {justAdded && !prefersReducedMotion ? (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -top-2 right-2 z-30"
                    >
                      {[0, 1, 2].map((sq) => (
                        <motion.span
                          key={sq}
                          initial={{ opacity: 1, x: 0, y: 0, scale: 1, rotate: 0 }}
                          animate={{
                            opacity: [1, 1, 0],
                            x: 10 + sq * 14,
                            y: -48 - sq * 26,
                            scale: [1, 0.9, 0.6],
                            rotate: 18 + sq * 24,
                          }}
                          exit={{ opacity: 0 }}
                          transition={{
                            duration: DURATION.reveal,
                            delay: sq * 0.05,
                            ease: EASE_PIXEL,
                          }}
                          className="absolute w-2.5 h-2.5 rounded-[2px] bg-volt shadow-sm"
                        />
                      ))}
                    </div>
                  ) : null}
                </AnimatePresence>

                <button
                  type="button"
                  aria-label={
                    wishlisted
                      ? `Remove ${product.title} from wishlist`
                      : `Save ${product.title} to wishlist`
                  }
                  disabled={wishlistBusy}
                  onClick={handleQuickWishlist}
                  className={`w-7 h-7 rounded-full border inline-flex items-center justify-center transition-transform duration-micro hover:scale-110 active:scale-90 cursor-pointer ${
                    wishlisted
                      ? "bg-rose border-rose text-midnight"
                      : "bg-snow border-fog text-midnight"
                  }`}
                >
                  <Heart
                    size={13}
                    strokeWidth={1.75}
                    className={wishlisted ? "fill-error text-error" : ""}
                    aria-hidden="true"
                  />
                </button>

                <button
                  type="button"
                  aria-label={
                    isInCart
                      ? `${product.title} in cart`
                      : `Add ${product.title} to cart`
                  }
                  onClick={handleQuickCart}
                  className={`w-7 h-7 rounded-full inline-flex items-center justify-center transition-transform duration-micro hover:scale-110 active:scale-90 cursor-pointer ${
                    isInCart || justAdded
                      ? "bg-volt text-on-volt"
                      : "bg-midnight text-snow"
                  }`}
                >
                  {isInCart || justAdded ? (
                    <Check size={14} strokeWidth={2.2} aria-hidden="true" />
                  ) : (
                    <ShoppingCart size={13} strokeWidth={1.75} aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>
          </div>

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
              href={ROUTES.productDetails(product.slug)}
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
            href={ROUTES.productDetails(product.slug)}
            className="w-full min-h-[44px] px-5 rounded-full bg-snow border border-fog text-midnight font-label text-label-md inline-flex items-center justify-center gap-2 group-hover:bg-midnight group-hover:text-snow group-hover:border-midnight transition-colors duration-micro"
          >
            <span>View Details</span>
            <ArrowRight
              size={17}
              strokeWidth={1.75}
              className="opacity-0 -ml-4 group-hover:opacity-100 group-hover:ml-0 group-hover:text-volt transition-all duration-micro"
              aria-hidden="true"
            />
          </Link>
        </div>
      </article>
    </TiltCard>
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