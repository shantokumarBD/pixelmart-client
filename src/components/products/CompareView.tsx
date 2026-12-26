"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import {
  ArrowLeft,
  GitCompareArrows,
  ShoppingBag,
  Star,
  X,
} from "lucide-react";
import type { CompareProduct } from "@/actions/wishlist";
import { useCart } from "@/components/cart/CartProvider";
import { CompareProductPicker } from "@/components/products/CompareProductPicker";
import { useToast } from "@/components/shared/ToastProvider";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ROUTES } from "@/constants/domain";
import { useCompareList } from "@/hooks/useCompareList";
import { authClient } from "@/lib/auth/auth-client";
import { formatFileSize, formatPaisa } from "@/lib/format";

export function CompareView({
  initialIds,
  initialProducts,
}: {
  initialIds: string[];
  initialProducts: CompareProduct[];
}) {
  const router = useRouter();
  const { addItem, openCart } = useCart();
  const { showToast } = useToast();
  const { data: session } = authClient.useSession();
  const { compareIds, toggleCompare, removeCompare, clearCompare } =
    useCompareList();

  const userRole = session?.user?.role;
  const canBuy = !session?.user || userRole === "BUYER";
  const validIds = initialProducts.map((p) => p._id);

  useEffect(() => {
    if (initialIds.length === 0 && compareIds.length > 0) {
      router.replace(`${ROUTES.compare}?ids=${compareIds.join(",")}`);
      return;
    }

    if (initialIds.length > validIds.length) {
      const validSet = new Set(validIds);
      for (const id of initialIds) {
        if (!validSet.has(id) && compareIds.includes(id)) {
          removeCompare(id);
        }
      }
      router.replace(
        validIds.length > 0
          ? `${ROUTES.compare}?ids=${validIds.join(",")}`
          : ROUTES.compare
      );
    }
  }, [compareIds, initialIds, removeCompare, router, validIds]);

  function handleAddFromPicker(productId: string) {
    if (validIds.includes(productId)) return;
    if (validIds.length >= 3) {
      showToast({
        title: "Compare list is full",
        description: "Remove one product to add another (max 3).",
        tone: "warning",
      });
      return;
    }

    if (!compareIds.includes(productId) && compareIds.length < 3) {
      toggleCompare(productId);
    }

    const nextIds = [...validIds, productId].slice(0, 3);
    router.replace(`${ROUTES.compare}?ids=${nextIds.join(",")}`);
  }

  function handleRemoveItem(productId: string) {
    removeCompare(productId);
    const remaining = validIds.filter((id) => id !== productId);
    router.replace(
      remaining.length > 0
        ? `${ROUTES.compare}?ids=${remaining.join(",")}`
        : ROUTES.compare
    );
  }

  function handleClearAll() {
    clearCompare();
    router.replace(ROUTES.compare);
  }

  function handleAddToCart(product: CompareProduct) {
    if (!canBuy) {
      showToast({
        title: "Buyer account required",
        description: "Only Buyer accounts can purchase products.",
        tone: "warning",
      });
      return;
    }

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
    <main className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 py-8 flex flex-col gap-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex flex-col gap-1">
          <span className="font-heading text-eyebrow uppercase text-slate">
            Side-by-Side Comparison
          </span>
          <h1 className="font-heading text-h2 text-midnight">
            Compare Products ({initialProducts.length} / 3)
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {initialProducts.length > 0 || initialIds.length > 0 ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleClearAll}
            >
              Clear All
            </Button>
          ) : null}
          <Link
            href={ROUTES.explore}
            className={buttonVariants({ variant: "outline", size: "sm" })}
          >
            <ArrowLeft className="size-3.5" />
            Explore Products
          </Link>
        </div>
      </div>

      <CompareProductPicker
        selectedIds={validIds}
        onAddProduct={handleAddFromPicker}
      />

      {initialProducts.length === 0 ? (
        <Card className="p-10 items-center text-center gap-3">
          <span className="size-12 rounded-full bg-lilac flex items-center justify-center text-midnight">
            <GitCompareArrows className="size-5" />
          </span>
          <h2 className="font-heading text-h4 text-midnight">
            Select products above to compare
          </h2>
          <p className="text-xs text-slate max-w-md">
            Pick up to 3 digital assets using the search bar above to compare
            price, file type, rating, sales, and specs side-by-side.
          </p>
        </Card>
      ) : (
        <Card className="p-0 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] border-collapse text-left">
              <thead>
                <tr className="border-b border-fog bg-chalk/60">
                  <th className="sticky left-0 z-10 w-28 sm:w-40 bg-chalk p-3 sm:p-4 text-xs font-bold uppercase tracking-wide text-slate align-middle border-r border-fog/60">
                    Specification
                  </th>
                  {initialProducts.map((product) => (
                    <th key={product._id} className="p-3 sm:p-4 align-top">
                      <div className="flex items-start justify-between gap-2.5">
                        <div className="flex flex-col lg:flex-row lg:items-center gap-2.5 lg:gap-3 min-w-0">
                          <div className="relative w-20 h-14 shrink-0 rounded-xl overflow-hidden border border-fog bg-snow">
                            <Image
                              src={product.thumbnailUrl}
                              alt={product.title}
                              fill
                              sizes="80px"
                              className="object-cover"
                            />
                          </div>

                          <div className="min-w-0">
                            <Link
                              href={ROUTES.productDetails(product.slug)}
                              className="font-heading text-sm font-bold text-midnight hover:text-iris line-clamp-2"
                            >
                              {product.title}
                            </Link>
                            <span className="mt-0.5 block text-[11px] font-medium text-slate truncate">
                              {product.categoryName}
                            </span>
                          </div>
                        </div>

                        <button
                          type="button"
                          aria-label={`Remove ${product.title}`}
                          onClick={() => handleRemoveItem(product._id)}
                          className="size-9 sm:size-7 rounded-full border border-fog bg-snow text-slate hover:bg-error-tint hover:text-error inline-flex items-center justify-center shrink-0 cursor-pointer"
                        >
                          <X className="size-3.5" />
                        </button>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody className="divide-y divide-fog text-sm">
                <tr>
                  <td className="sticky left-0 z-10 bg-snow p-3 sm:p-4 font-semibold text-slate border-r border-fog/60">
                    Price
                  </td>
                  {initialProducts.map((p) => {
                    const effective = p.discountPrice ?? p.price;
                    return (
                      <td
                        key={p._id}
                        className="p-3 sm:p-4 font-price font-extrabold text-midnight tabular-nums"
                      >
                        {formatPaisa(effective)}
                        {p.discountPrice !== null &&
                        p.discountPrice < p.price ? (
                          <span className="ml-2 text-xs font-normal text-slate line-through">
                            {formatPaisa(p.price)}
                          </span>
                        ) : null}
                      </td>
                    );
                  })}
                </tr>

                <tr>
                  <td className="sticky left-0 z-10 bg-snow p-3 sm:p-4 font-semibold text-slate border-r border-fog/60">
                    File Format
                  </td>
                  {initialProducts.map((p) => (
                    <td key={p._id} className="p-3 sm:p-4 text-midnight">
                      <span className="inline-flex items-center rounded-full bg-sky px-2.5 py-0.5 text-xs font-bold">
                        {p.fileType}
                      </span>
                      {typeof p.fileSizeBytes === "number" ? (
                        <span className="ml-2 text-xs text-slate">
                          {formatFileSize(p.fileSizeBytes)}
                        </span>
                      ) : null}
                    </td>
                  ))}
                </tr>

                <tr>
                  <td className="sticky left-0 z-10 bg-snow p-3 sm:p-4 font-semibold text-slate border-r border-fog/60">
                    Rating
                  </td>
                  {initialProducts.map((p) => (
                    <td key={p._id} className="p-3 sm:p-4">
                      <span className="inline-flex items-center gap-1 font-semibold text-midnight">
                        <Star className="size-4 fill-amber text-amber" />
                        {p.averageRating > 0
                          ? p.averageRating.toFixed(1)
                          : "New"}
                        <span className="text-xs font-normal text-slate">
                          ({p.reviewCount})
                        </span>
                      </span>
                    </td>
                  ))}
                </tr>

                <tr>
                  <td className="sticky left-0 z-10 bg-snow p-3 sm:p-4 font-semibold text-slate border-r border-fog/60">
                    Total Sales
                  </td>
                  {initialProducts.map((p) => (
                    <td
                      key={p._id}
                      className="p-3 sm:p-4 font-semibold text-midnight tabular-nums"
                    >
                      {p.totalSales}
                    </td>
                  ))}
                </tr>

                <tr>
                  <td className="sticky left-0 z-10 bg-snow p-3 sm:p-4 font-semibold text-slate border-r border-fog/60">
                    Creator
                  </td>
                  {initialProducts.map((p) => (
                    <td key={p._id} className="p-3 sm:p-4">
                      <Link
                        href={ROUTES.sellerProfile(p.sellerId)}
                        className="text-iris font-semibold hover:underline"
                      >
                        {p.sellerName}
                      </Link>
                    </td>
                  ))}
                </tr>

                <tr>
                  <td className="sticky left-0 z-10 bg-snow p-3 sm:p-4 font-semibold text-slate align-top border-r border-fog/60">
                    Summary
                  </td>
                  {initialProducts.map((p) => (
                    <td
                      key={p._id}
                      className="p-3 sm:p-4 text-xs text-slate leading-relaxed align-top"
                    >
                      {p.shortDescription}
                    </td>
                  ))}
                </tr>

                <tr>
                  <td className="sticky left-0 z-10 bg-snow p-3 sm:p-4 font-semibold text-slate border-r border-fog/60">
                    Actions
                  </td>
                  {initialProducts.map((p) => (
                    <td key={p._id} className="p-3 sm:p-4">
                      <div className="flex flex-wrap items-center gap-2">
                        {canBuy ? (
                          <Button
                            type="button"
                            size="sm"
                            onClick={() => handleAddToCart(p)}
                          >
                            <ShoppingBag className="size-3.5" />
                            Add to Cart
                          </Button>
                        ) : null}
                        <Link
                          href={ROUTES.productDetails(p.slug)}
                          className={buttonVariants({
                            variant: "outline",
                            size: "sm",
                          })}
                        >
                          Details
                        </Link>
                      </div>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </main>
  );
}