"use client";

import Image from "next/image";
import {
  ArrowUpRight,
  Check,
  Heart,
  Lock,
  ShoppingBag,
  Star,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { formatPaisa } from "@/lib/format";
import type { AiProductSummary, LockedFeatureType } from "@/validations/ai";

interface CompareProductMiniCardsProps {
  products: AiProductSummary[];
  reasonsByProductId?: Record<string, string>;
  isAuthenticated: boolean;
  canBuy: boolean;
  cartProductIds: string[];
  isWishlisted: (productId: string) => boolean;
  onOpenProduct: (slug: string, title?: string) => void;
  onAddToCart: (product: AiProductSummary) => void;
  onToggleWishlist: (product: AiProductSummary) => void;
  onLockedAction: (feature: LockedFeatureType, productTitle?: string) => void;
}

export function CompareProductMiniCards({
  products,
  reasonsByProductId,
  isAuthenticated,
  canBuy,
  cartProductIds,
  isWishlisted,
  onOpenProduct,
  onAddToCart,
  onToggleWishlist,
  onLockedAction,
}: CompareProductMiniCardsProps) {
  if (products.length === 0) {
    return null;
  }

  return (
    <div className="mt-2.5 grid grid-cols-1 gap-2">
      {products.map((product) => {
        const effectivePrice = product.discountPrice ?? product.price;
        const hasDiscount =
          product.discountPrice !== null &&
          product.discountPrice < product.price;
        const reason = reasonsByProductId?.[product._id];
        const inCart = canBuy && cartProductIds.includes(product._id);
        const saved = canBuy && isWishlisted(product._id);

        return (
          <Card
            key={product._id}
            size="sm"
            className="rounded-2xl border-fog bg-snow py-2.5 shadow-none"
          >
            <CardContent className="px-3">
              <div className="flex items-start gap-2.5">
                <div className="relative size-12 shrink-0 overflow-hidden rounded-xl border border-fog bg-chalk">
                  <Image
                    src={product.thumbnailUrl}
                    alt={product.title}
                    fill
                    sizes="48px"
                    className="object-cover"
                  />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-[11px] font-semibold uppercase tracking-wide text-slate">
                      {product.fileType} • {product.categoryName}
                      {product.version ? ` • v${product.version}` : ""}
                    </span>
                    <span className="inline-flex shrink-0 items-center gap-0.5 text-[11px] font-semibold text-midnight">
                      <Star className="size-3 fill-amber text-amber" />
                      {product.averageRating.toFixed(1)}
                    </span>
                  </div>

                  <p className="mt-0.5 truncate text-xs font-bold text-midnight">
                    {product.title}
                  </p>

                  {reason ? (
                    <p className="mt-0.5 line-clamp-2 text-[11px] leading-snug text-slate">
                      {reason}
                    </p>
                  ) : null}

                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-xs font-extrabold text-midnight tabular-nums">
                        {formatPaisa(effectivePrice)}
                      </span>
                      {hasDiscount ? (
                        <span className="text-[11px] text-slate line-through tabular-nums">
                          {formatPaisa(product.price)}
                        </span>
                      ) : null}
                      <span className="text-[10px] text-slate">
                        ({product.totalSales} sales)
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="h-9 sm:h-7 px-3 sm:px-2.5 text-xs sm:text-[11px]"
                        onClick={() => onOpenProduct(product.slug, product.title)}
                      >
                        View
                        <ArrowUpRight className="size-3" />
                      </Button>

                      {!isAuthenticated ? (
                        <>
                          <Button
                            type="button"
                            variant="outline"
                            size="icon-sm"
                            className="size-9 sm:size-7"
                            aria-label="Sign in to unlock wishlist"
                            onClick={() =>
                              onLockedAction("WISHLIST", product.title)
                            }
                          >
                            <Heart className="size-3.5 text-slate" />
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="h-9 sm:h-7 px-3 sm:px-2.5 text-xs sm:text-[11px]"
                            onClick={() =>
                              onLockedAction("CART", product.title)
                            }
                          >
                            <Lock className="size-3" />
                            Add
                          </Button>
                        </>
                      ) : canBuy ? (
                        <>
                          <Button
                            type="button"
                            variant="outline"
                            size="icon-sm"
                            className={
                              saved
                                ? "size-9 sm:size-7 border-error/40 bg-error-tint text-error hover:bg-error-tint"
                                : "size-9 sm:size-7"
                            }
                            aria-label={
                              saved ? "Remove from wishlist" : "Add to wishlist"
                            }
                            onClick={() => onToggleWishlist(product)}
                          >
                            <Heart
                              className={
                                saved
                                  ? "size-3.5 fill-error text-error"
                                  : "size-3.5 text-midnight"
                              }
                            />
                          </Button>
                          <Button
                            type="button"
                            variant={inCart ? "outline" : "default"}
                            size="sm"
                            className="h-9 sm:h-7 px-3 sm:px-2.5 text-xs sm:text-[11px]"
                            onClick={() => onAddToCart(product)}
                          >
                            {inCart ? (
                              <>
                                <Check className="size-3" />
                                In Cart
                              </>
                            ) : (
                              <>
                                <ShoppingBag className="size-3" />
                                Add
                              </>
                            )}
                          </Button>
                        </>
                      ) : null}
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}