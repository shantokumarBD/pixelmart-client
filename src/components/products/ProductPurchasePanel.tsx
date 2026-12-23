"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Download,
  GitCompareArrows,
  Heart,
  Infinity as InfinityIcon,
  ShieldCheck,
  ShoppingBag,
  Star,
  User,
  Zap,
} from "lucide-react";
import { checkProductOwnedAction } from "@/actions/buyer";
import { fetchMyWishlistAction, toggleWishlistAction } from "@/actions/wishlist";
import { useCart } from "@/components/cart/CartProvider";
import { useToast } from "@/components/shared/ToastProvider";
import { Button, buttonVariants } from "@/components/ui/button";
import { ROUTES } from "@/constants/domain";
import { useCompareList } from "@/hooks/useCompareList";
import type { ProductDetail } from "@/lib/api/catalog";
import { authClient } from "@/lib/auth/auth-client";
import { formatDate, formatFileSize, formatPaisa } from "@/lib/format";

interface SessionUser {
  id?: string;
  role?: string | null;
}

export function ProductPurchasePanel({ product }: { product: ProductDetail }) {
  const router = useRouter();
  const { showToast } = useToast();
  const { items, addItem, openCart } = useCart();
  const { compareIds, toggleCompare } = useCompareList();
  const { data: session } = authClient.useSession();

  const user = session?.user as SessionUser | undefined;

  const hasDiscount =
    product.discountPrice !== null && product.discountPrice < product.price;
  const effectivePrice = hasDiscount
    ? (product.discountPrice as number)
    : product.price;
  const discountPercent = hasDiscount
    ? Math.round(((product.price - effectivePrice) / product.price) * 100)
    : 0;

  const isOwnProduct = user?.id === product.sellerId;
  const isRestrictedRole = user?.role === "SELLER" || user?.role === "ADMIN";
  const isInCart = items.some((item) => item.productId === product._id);
  const isCompared = compareIds.includes(product._id);

  const ownershipKey =
    user?.id && user.role === "BUYER" && !isOwnProduct
      ? `${user.id}:${product._id}`
      : null;

  const wishlistKey =
    user?.id && user.role === "BUYER" ? `${user.id}:${product._id}` : null;

  const [ownership, setOwnership] = useState<{
    key: string;
    orderId: string | null;
  } | null>(null);

  const [wishlistState, setWishlistState] = useState<{
    key: string;
    saved: boolean;
  } | null>(null);
  const [wishlistPending, setWishlistPending] = useState(false);

  const ownedOrderId =
    ownershipKey && ownership?.key === ownershipKey ? ownership.orderId : null;
  const isWishlisted =
    Boolean(wishlistKey) &&
    wishlistState?.key === wishlistKey &&
    wishlistState.saved;

  useEffect(() => {
    if (!ownershipKey) return;
    let active = true;

    checkProductOwnedAction(product._id).then((orderId) => {
      if (active) {
        setOwnership({ key: ownershipKey, orderId });
      }
    });

    return () => {
      active = false;
    };
  }, [ownershipKey, product._id]);

  useEffect(() => {
    if (!wishlistKey) return;
    let active = true;

    fetchMyWishlistAction().then((res) => {
      if (active && res.success) {
        setWishlistState({
          key: wishlistKey,
          saved: res.wishlistIds.includes(product._id),
        });
      }
    });

    return () => {
      active = false;
    };
  }, [wishlistKey, product._id]);

  function buildCartItem() {
    return {
      productId: product._id,
      slug: product.slug,
      title: product.title,
      sellerName: product.sellerName,
      thumbnailUrl: product.thumbnailUrl,
      fileType: product.fileType,
      regularPrice: product.price,
      unitPrice: effectivePrice,
    };
  }

  function handleAction(action: "buy" | "cart") {
    if (ownedOrderId) {
      router.push(`${ROUTES.buyerPurchases}?order=${ownedOrderId}`);
      return;
    }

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
        description: "Only buyer accounts can purchase digital products.",
        tone: "warning",
      });
      return;
    }

    if (action === "cart") {
      if (isInCart) {
        openCart();
        return;
      }

      addItem(buildCartItem());
      showToast({
        title: "Added to cart",
        description: `${product.title} · ${formatPaisa(effectivePrice)}`,
        tone: "success",
      });
      openCart();
      return;
    }

    if (!isInCart) {
      addItem(buildCartItem());
    }

    if (!user) {
      router.push(
        `${ROUTES.login}?callbackUrl=${encodeURIComponent(ROUTES.checkout)}`
      );
      return;
    }

    router.push(ROUTES.checkout);
  }

  async function handleToggleWishlist() {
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

    if (wishlistPending || !wishlistKey) return;
    setWishlistPending(true);

    try {
      const res = await toggleWishlistAction(product._id, isWishlisted);
      if (!res.success) {
        showToast({
          title: "Wishlist update failed",
          description: res.message,
          tone: "error",
        });
        return;
      }

      const nextSaved = res.wishlist.includes(product._id);
      setWishlistState({ key: wishlistKey, saved: nextSaved });
      showToast({
        title: nextSaved ? "Saved to wishlist" : "Removed from wishlist",
        description: product.title,
        tone: nextSaved ? "success" : "info",
      });
    } finally {
      setWishlistPending(false);
    }
  }

  function handleToggleCompare() {
    const result = toggleCompare(product._id);
    if (result === "full") {
      showToast({
        title: "Compare list is full",
        description: "You can compare up to 3 products at once.",
        tone: "warning",
      });
      return;
    }

    showToast({
      title:
        result === "added" ? "Added to comparison" : "Removed from comparison",
      description: product.title,
      tone: result === "added" ? "success" : "info",
    });
  }

  return (
    <div className="flex flex-col gap-5">
      {/* Main Purchase Snow Card */}
      <div className="bg-snow border border-fog rounded-card p-6 shadow-[0_1px_2px_rgba(11,18,32,0.06)] flex flex-col gap-5">
        <div className="flex flex-col gap-2.5">
          <span className="self-start inline-flex items-center h-7 px-3 rounded-full bg-lilac border border-fog font-label text-label-sm text-midnight">
            {product.categoryName}
          </span>
          <h1 className="font-h2 text-h2 text-midnight">{product.title}</h1>

          <div className="flex items-center gap-2">
            <Star
              size={17}
              strokeWidth={1.75}
              className="text-amber fill-amber"
              aria-hidden="true"
            />
            <span className="font-label text-label-md text-midnight tabular-nums">
              {product.averageRating > 0
                ? product.averageRating.toFixed(1)
                : "New"}
            </span>
            <a
              href="#reviews-section"
              className="font-body text-body-sm text-iris hover:underline tabular-nums"
            >
              ({product.reviewCount} reviews)
            </a>
          </div>
        </div>

        {/* Price Row */}
        <div className="flex items-center gap-3">
          <span className="font-price text-h1 font-extrabold text-midnight tabular-nums">
            {formatPaisa(effectivePrice)}
          </span>
          {hasDiscount ? (
            <>
              <span className="font-price text-body text-slate line-through tabular-nums">
                {formatPaisa(product.price)}
              </span>
              <span className="inline-flex items-center h-6 px-2.5 rounded-full bg-volt text-on-volt font-label text-label-sm tabular-nums">
                -{discountPercent}%
              </span>
            </>
          ) : null}
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col gap-2.5">
          {ownedOrderId ? (
            <>
              <div className="flex items-center justify-center gap-2 rounded-input bg-mint/60 border border-success/30 px-3.5 py-2.5 text-xs font-semibold text-midnight">
                <CheckCircle2
                  size={16}
                  strokeWidth={2}
                  className="text-success shrink-0"
                  aria-hidden="true"
                />
                <span>You already own this product</span>
              </div>

              <Link
                href={`${ROUTES.buyerPurchases}?order=${ownedOrderId}`}
                className={`${buttonVariants({ variant: "default", size: "default" })} w-full h-12`}
              >
                <Download size={18} strokeWidth={1.75} aria-hidden="true" />
                <span>Download from My Purchases</span>
              </Link>
            </>
          ) : (
            <>
              <Button
                type="button"
                disabled={isOwnProduct}
                onClick={() => handleAction("buy")}
                className="w-full h-12"
              >
                <span>Buy Now</span>
                <ArrowRight size={18} strokeWidth={1.75} aria-hidden="true" />
              </Button>

              <Button
                type="button"
                variant="outline"
                disabled={isOwnProduct}
                onClick={() => handleAction("cart")}
                className={`w-full h-12 ${
                  isInCart
                    ? "bg-mint/60 border-success/40 hover:border-success"
                    : "border-midnight"
                }`}
              >
                {isInCart ? (
                  <>
                    <Check
                      size={18}
                      strokeWidth={2}
                      className="text-success"
                      aria-hidden="true"
                    />
                    <span>In Cart · View Cart</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag size={18} strokeWidth={1.75} aria-hidden="true" />
                    <span>Add to Cart</span>
                  </>
                )}
              </Button>

              {isOwnProduct ? (
                <p className="font-caption text-caption text-slate text-center">
                  You published this product.
                </p>
              ) : isRestrictedRole ? (
                <p className="font-caption text-caption text-slate text-center">
                  Switch to a buyer account to purchase.
                </p>
              ) : null}
            </>
          )}

          {/* Secondary Row: Wishlist + Compare */}
          <div className="grid grid-cols-2 gap-2 pt-1">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={wishlistPending}
              onClick={() => void handleToggleWishlist()}
              className={isWishlisted ? "bg-rose/60 border-error/30" : ""}
            >
              <Heart
                size={15}
                strokeWidth={1.75}
                className={isWishlisted ? "fill-error text-error" : ""}
                aria-hidden="true"
              />
              <span>{isWishlisted ? "Saved" : "Wishlist"}</span>
            </Button>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleToggleCompare}
              className={isCompared ? "bg-lilac border-iris/40" : ""}
            >
              <GitCompareArrows size={15} strokeWidth={1.75} aria-hidden="true" />
              <span>
                {isCompared ? `Compared (${compareIds.length}/3)` : "Compare"}
              </span>
            </Button>
          </div>
        </div>

        {/* Trust Items */}
        <ul className="pt-4 border-t border-fog flex flex-col gap-2.5">
          <li className="flex items-center gap-2.5 text-body-sm text-slate">
            <ShieldCheck
              size={18}
              strokeWidth={1.75}
              className="text-midnight shrink-0"
              aria-hidden="true"
            />
            <span>Secure Stripe payment in ৳ BDT</span>
          </li>
          <li className="flex items-center gap-2.5 text-body-sm text-slate">
            <Zap
              size={18}
              strokeWidth={1.75}
              className="text-midnight shrink-0"
              aria-hidden="true"
            />
            <span>Instant download after payment</span>
          </li>
          <li className="flex items-center gap-2.5 text-body-sm text-slate">
            <InfinityIcon
              size={18}
              strokeWidth={1.75}
              className="text-midnight shrink-0"
              aria-hidden="true"
            />
            <span>Keep your file forever with free updates</span>
          </li>
        </ul>
      </div>

      {/* File Info Card */}
      <div className="bg-snow border border-fog rounded-card p-5 shadow-[0_1px_2px_rgba(11,18,32,0.06)] flex flex-col gap-4">
        <div className="grid grid-cols-3 gap-3 pb-3.5 border-b border-fog">
          <div className="flex flex-col gap-1">
            <span className="font-caption text-caption text-slate">
              File type
            </span>
            <span className="self-start inline-flex items-center h-6 px-2.5 rounded-full bg-chalk border border-fog font-label text-label-sm text-midnight">
              {product.fileType}
            </span>
          </div>
          <div className="flex flex-col gap-1">
            <span className="font-caption text-caption text-slate">
              File size
            </span>
            <span className="font-label text-label-md text-midnight tabular-nums">
              {formatFileSize(product.fileSizeBytes)}
            </span>
          </div>
          <div className="flex flex-col gap-1">
            <span className="font-caption text-caption text-slate">
              Updated
            </span>
            <span className="font-label text-label-md text-midnight tabular-nums">
              {formatDate(product.updatedAt)}
            </span>
          </div>
        </div>

        {product.tags.length > 0 ? (
          <div className="flex flex-wrap gap-1.5">
            {product.tags.map((tag) => (
              <Link
                key={tag}
                href={`/explore-products?search=${encodeURIComponent(tag)}`}
                className="inline-flex items-center h-7 px-3 rounded-full bg-chalk border border-fog font-label text-label-sm text-midnight hover:bg-fog transition-colors duration-micro"
              >
                {tag}
              </Link>
            ))}
          </div>
        ) : null}
      </div>

      {/* Seller Card */}
      <div className="bg-snow border border-fog rounded-card p-5 shadow-[0_1px_2px_rgba(11,18,32,0.06)] flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-12 h-12 rounded-full bg-lilac border border-fog overflow-hidden shrink-0 flex items-center justify-center ring-2 ring-volt">
            {product.sellerImage ? (
              <Image
                src={product.sellerImage}
                alt={product.sellerName}
                width={48}
                height={48}
                className="w-full h-full object-cover"
              />
            ) : (
              <User
                size={20}
                strokeWidth={1.75}
                className="text-iris"
                aria-hidden="true"
              />
            )}
          </div>
          <div className="min-w-0 flex flex-col gap-0.5">
            <span className="font-h4 text-h4 text-midnight truncate">
              {product.sellerName}
            </span>
            <span className="font-caption text-caption text-slate truncate">
              {product.totalSales} total sales
            </span>
          </div>
        </div>

        <Link
          href={`/sellers/${product.sellerId}`}
          className="font-label text-label-sm text-iris hover:underline shrink-0"
        >
          View profile
        </Link>
      </div>
    </div>
  );
}