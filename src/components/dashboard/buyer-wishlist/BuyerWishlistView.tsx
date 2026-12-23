"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowUpRight, Heart, ShoppingBag, Star, Trash2 } from "lucide-react";
import { toggleWishlistAction, type CompareProduct } from "@/actions/wishlist";
import { useCart } from "@/components/cart/CartProvider";
import { useToast } from "@/components/shared/ToastProvider";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ROUTES } from "@/constants/domain";
import { formatPaisa } from "@/lib/format";

export function BuyerWishlistView({
  initialProducts,
}: {
  initialProducts: CompareProduct[];
}) {
  const router = useRouter();
  const { addItem, openCart } = useCart();
  const { showToast } = useToast();

  const [products, setProducts] = useState(initialProducts);
  const [removingId, setRemovingId] = useState<string | null>(null);

  async function handleRemove(productId: string) {
    if (removingId) return;
    setRemovingId(productId);

    try {
      const res = await toggleWishlistAction(productId, true);
      if (!res.success) {
        showToast({
          title: "Could not remove item",
          description: res.message,
          tone: "error",
        });
        return;
      }

      setProducts((prev) => prev.filter((item) => item._id !== productId));
      showToast({
        title: "Removed from wishlist",
        tone: "info",
      });
      router.refresh();
    } finally {
      setRemovingId(null);
    }
  }

  function handleAddToCart(product: CompareProduct) {
    const status = addItem({
      productId: product._id,
      slug: product.slug,
      title: product.title,
      sellerName: product.sellerName,
      thumbnailUrl: product.thumbnailUrl,
      fileType: product.fileType,
      regularPrice: product.price,
      unitPrice: product.discountPrice ?? product.price,
    });
    openCart();
    showToast({
      title: status === "added" ? "Added to cart" : "Already in cart",
      description: product.title,
      tone: status === "added" ? "success" : "info",
    });
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h1 className="font-heading text-h2 text-midnight">Saved Wishlist</h1>
          <p className="text-sm text-slate">
            Keep track of approved digital products you plan to buy later.
          </p>
        </div>

        <Link
          href={ROUTES.explore}
          className={buttonVariants({ variant: "outline", size: "sm" })}
        >
          Browse Marketplace
        </Link>
      </div>

      {products.length === 0 ? (
        <Card className="p-10 items-center text-center gap-3">
          <span className="size-12 rounded-full bg-rose flex items-center justify-center text-midnight">
            <Heart className="size-5" />
          </span>
          <h2 className="font-heading text-h4 text-midnight">
            Your wishlist is empty
          </h2>
          <p className="text-xs text-slate max-w-md">
            Save templates, UI kits, or starter code from any product page so
            you can find them easily later.
          </p>
          <Link
            href={ROUTES.explore}
            className={buttonVariants({ size: "sm", className: "mt-1" })}
          >
            Explore Products
          </Link>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {products.map((product) => {
            const effectivePrice = product.discountPrice ?? product.price;
            const hasDiscount =
              product.discountPrice !== null &&
              product.discountPrice < product.price;

            return (
              <Card
                key={product._id}
                className="p-4 flex flex-col justify-between gap-4"
              >
                <div className="flex flex-col gap-3">
                  <Link
                    href={ROUTES.productDetails(product.slug)}
                    className="relative w-full aspect-[4/3] rounded-thumb overflow-hidden border border-fog bg-chalk"
                  >
                    <Image
                      src={product.thumbnailUrl}
                      alt={product.title}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-cover"
                    />
                    <span className="absolute top-2.5 left-2.5 rounded-full bg-midnight px-2.5 py-0.5 text-[11px] font-semibold text-snow">
                      {product.fileType}
                    </span>
                  </Link>

                  <div className="flex items-center justify-between gap-2 text-xs text-slate">
                    <span className="truncate">{product.categoryName}</span>
                    <span className="inline-flex items-center gap-1 font-semibold text-midnight shrink-0">
                      <Star className="size-3.5 fill-amber text-amber" />
                      {product.averageRating > 0
                        ? product.averageRating.toFixed(1)
                        : "New"}
                    </span>
                  </div>

                  <Link
                    href={ROUTES.productDetails(product.slug)}
                    className="font-heading font-bold text-base text-midnight line-clamp-2 hover:text-iris"
                  >
                    {product.title}
                  </Link>

                  <div className="flex items-baseline gap-2">
                    <span className="font-price font-extrabold text-lg text-midnight tabular-nums">
                      {formatPaisa(effectivePrice)}
                    </span>
                    {hasDiscount ? (
                      <span className="text-xs text-slate line-through tabular-nums">
                        {formatPaisa(product.price)}
                      </span>
                    ) : null}
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-3 border-t border-fog">
                  <Button
                    type="button"
                    size="sm"
                    className="flex-1"
                    onClick={() => handleAddToCart(product)}
                  >
                    <ShoppingBag className="size-3.5" />
                    Add to Cart
                  </Button>

                  <Link
                    href={ROUTES.productDetails(product.slug)}
                    aria-label={`View ${product.title}`}
                    className={buttonVariants({
                      variant: "outline",
                      size: "icon-sm",
                    })}
                  >
                    <ArrowUpRight className="size-4" />
                  </Link>

                  <Button
                    type="button"
                    variant="outline"
                    size="icon-sm"
                    disabled={removingId === product._id}
                    aria-label={`Remove ${product.title} from wishlist`}
                    onClick={() => void handleRemove(product._id)}
                  >
                    <Trash2 className="size-4 text-error" />
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}