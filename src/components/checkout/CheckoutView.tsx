"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AlertTriangle, Ban } from "lucide-react";
import {
  createOrderCheckoutAction,
  previewOrderAction,
} from "@/actions/orders";
import { useCart } from "@/components/cart/CartProvider";
import { CheckoutProgress } from "@/components/checkout/CheckoutProgress";
import { useToast } from "@/components/shared/ToastProvider";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ROUTES, type DigitalFileType } from "@/constants/domain";
import { formatPaisa } from "@/lib/format";
import type { OrderPreviewData } from "@/validations/order";
import { CheckoutSummaryCard } from "./CheckoutSummaryCard";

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

interface PreviewState {
  key: string;
  data: OrderPreviewData | null;
  error: string | null;
  code?: string;
}

export function CheckoutView() {
  const { items, isHydrated, removeItem } = useCart();
  const { showToast } = useToast();

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [couponInput, setCouponInput] = useState("");
  const [appliedCouponCode, setAppliedCouponCode] = useState<string | null>(
    null
  );
  const [couponError, setCouponError] = useState<string | null>(null);
  const [isApplyingCoupon, setIsApplyingCoupon] = useState(false);
  const skipPreviewKeyRef = useRef<string | null>(null);

  const [previewState, setPreviewState] = useState<PreviewState>({
    key: "",
    data: null,
    error: null,
  });

  const productIds = items.map((item) => item.productId);
  const productKey = productIds.join(",");
  const activePreviewKey = `${productKey}::${appliedCouponCode ?? ""}`;

  useEffect(() => {
    if (!isHydrated || !productKey) {
      return;
    }

    const keySnapshot = `${productKey}::${appliedCouponCode ?? ""}`;
    if (skipPreviewKeyRef.current === keySnapshot) {
      skipPreviewKeyRef.current = null;
      return;
    }

    let cancelled = false;
    const idsToCheck = productKey.split(",");

    async function loadLivePreview() {
      const result = await previewOrderAction(
        idsToCheck,
        appliedCouponCode ?? undefined
      );
      if (cancelled) return;

      if (!result.success) {
        if (result.code?.includes("COUPON") && appliedCouponCode) {
          setAppliedCouponCode(null);
          setCouponError(result.message);
          return;
        }

        setPreviewState({
          key: keySnapshot,
          data: null,
          error: result.message,
          code: result.code,
        });
        return;
      }

      setPreviewState({
        key: keySnapshot,
        data: result.data,
        error: null,
      });
    }

    void loadLivePreview();

    return () => {
      cancelled = true;
    };
  }, [isHydrated, productKey, appliedCouponCode]);

  const isLoadingPreview =
    isHydrated && productIds.length > 0 && previewState.key !== activePreviewKey;

  const livePreview =
    previewState.key === activePreviewKey ? previewState.data : null;
  const previewError =
    previewState.key === activePreviewKey ? previewState.error : null;

  const liveItemMap = new Map(
    (livePreview?.items ?? []).map((item) => [item.productId, item])
  );

  const changedItems = items.filter((item) => {
    const live = liveItemMap.get(item.productId);
    return live !== undefined && live.unitPrice !== item.unitPrice;
  });

  const fallbackSubtotal = items.reduce((s, i) => s + i.regularPrice, 0);
  const fallbackFinal = items.reduce((s, i) => s + i.unitPrice, 0);
  const subtotal = livePreview?.subtotal ?? fallbackSubtotal;
  const discountAmount =
    livePreview?.discountAmount ?? Math.max(0, fallbackSubtotal - fallbackFinal);
  const finalAmount = livePreview?.finalAmount ?? fallbackFinal;
  const appliedCoupon = livePreview?.appliedCoupon ?? null;

  const canPay =
    isHydrated &&
    items.length > 0 &&
    !isLoadingPreview &&
    !previewError &&
    livePreview !== null;

  async function handleApplyCoupon() {
    const code = couponInput.trim().toUpperCase();
    if (!code || productIds.length === 0 || isApplyingCoupon) return;

    setCouponError(null);
    setIsApplyingCoupon(true);

    const result = await previewOrderAction(productIds, code);
    setIsApplyingCoupon(false);

    if (!result.success) {
      setCouponError(result.message);
      showToast({
        title: "Coupon unavailable",
        description: result.message,
        tone: "error",
      });
      return;
    }

    const appliedKey = `${productKey}::${code}`;
    skipPreviewKeyRef.current = appliedKey;
    setPreviewState({
      key: appliedKey,
      data: result.data,
      error: null,
    });
    setAppliedCouponCode(code);
    showToast({
      title: `Coupon ${code} applied`,
      description: `You save an extra ${formatPaisa(
        result.data.couponDiscountAmount ?? 0
      )}.`,
      tone: "success",
    });
  }

  function handleRemoveCoupon() {
    skipPreviewKeyRef.current = null;
    setAppliedCouponCode(null);
    setCouponError(null);
    setCouponInput("");
  }

  async function handlePaySecurely() {
    if (!canPay || isSubmitting) return;

    setIsSubmitting(true);
    const result = await createOrderCheckoutAction(
      productIds,
      appliedCouponCode ?? undefined
    );

    if (!result.success) {
      setIsSubmitting(false);
      showToast({
        title: "Checkout failed",
        description: result.message,
        tone: "error",
      });
      return;
    }

    if (result.data.checkoutUrl) {
      window.location.assign(result.data.checkoutUrl);
    } else {
      setIsSubmitting(false);
    }
  }

  if (!isHydrated) {
    return (
      <main className="w-full max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-10 pt-8 pb-24 flex flex-col gap-6">
        <div className="h-6 w-56 rounded-full bg-fog animate-pulse" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 h-72 rounded-card bg-snow border border-fog animate-pulse" />
          <div className="lg:col-span-5 h-72 rounded-card bg-snow border border-fog animate-pulse" />
        </div>
      </main>
    );
  }

  return (
    <main className="w-full max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-10 pt-6 sm:pt-8 pb-28 lg:pb-20 flex flex-col gap-5 sm:gap-6">
      <CheckoutProgress />

      {items.length === 0 ? (
        <Card className="p-8 sm:p-10 items-center text-center gap-4">
          <h1 className="font-h2 text-h2 text-midnight">Your order is empty</h1>
          <p className="font-body text-body-sm text-slate max-w-[320px]">
            Add digital assets from the catalog to continue to checkout.
          </p>
          <Link href={ROUTES.explore} className={buttonVariants({ className: "h-11 px-6" })}>
            Explore Products
          </Link>
        </Card>
      ) : (
        <div className="flex flex-col lg:grid lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* Mobile summary stays at top */}
          <div className="w-full lg:hidden">
            <CheckoutSummaryCard
              subtotal={subtotal}
              discountAmount={discountAmount}
              finalAmount={finalAmount}
              canPay={canPay}
              isLoadingPreview={isLoadingPreview}
              isSubmitting={isSubmitting}
              disabledHint={previewError}
              couponInput={couponInput}
              onCouponInputChange={(value) => {
                setCouponInput(value);
                if (couponError) setCouponError(null);
              }}
              appliedCoupon={appliedCoupon}
              couponError={couponError}
              isApplyingCoupon={isApplyingCoupon}
              onApplyCoupon={handleApplyCoupon}
              onRemoveCoupon={handleRemoveCoupon}
              onPay={handlePaySecurely}
            />
          </div>

          {/* Left Column: Items */}
          <section
            aria-labelledby="checkout-heading"
            className="w-full lg:col-span-7 flex flex-col gap-4 sm:gap-5"
          >
            <div className="flex items-baseline justify-between gap-4">
              <h1 id="checkout-heading" className="font-h2 sm:font-h1 text-h2 sm:text-h1 text-midnight">
                Review your order
              </h1>
              <span className="inline-flex items-center h-7 px-3 rounded-full bg-snow border border-fog font-label text-label-sm text-slate tabular-nums shrink-0">
                {items.length} {items.length === 1 ? "item" : "items"}
              </span>
            </div>

            {previewError ? (
              <div
                role="alert"
                className="rounded-input bg-error-tint border border-error/30 px-4 py-3 flex items-start gap-2.5"
              >
                <Ban
                  size={18}
                  strokeWidth={1.75}
                  className="text-error shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <div className="flex flex-col gap-0.5">
                  <span className="font-label text-label-sm text-midnight">
                    Action required before payment
                  </span>
                  <span className="font-caption text-caption text-midnight">
                    {previewError} Remove the affected item below to continue.
                  </span>
                </div>
              </div>
            ) : null}

            {changedItems.length > 0 ? (
              <div
                role="alert"
                className="rounded-input bg-butter border border-amber/40 px-4 py-3 flex items-start gap-2.5"
              >
                <AlertTriangle
                  size={18}
                  strokeWidth={1.75}
                  className="text-midnight shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <div className="flex flex-col gap-0.5">
                  <span className="font-label text-label-sm text-midnight">
                    Price changed since you added to cart
                  </span>
                  <span className="font-caption text-caption text-midnight">
                    Live server pricing is applied below. Your updated final amount is{" "}
                    {formatPaisa(finalAmount)}.
                  </span>
                </div>
              </div>
            ) : null}

            <div className="flex flex-col gap-3 sm:gap-4">
              {items.map((item) => {
                const live = liveItemMap.get(item.productId);
                const priceChanged = live !== undefined && live.unitPrice !== item.unitPrice;
                const displayPrice = live?.unitPrice ?? item.unitPrice;
                const tintClass = FILE_TYPE_TINTS[item.fileType] ?? "bg-lilac";

                return (
                  <Card
                    key={item.productId}
                    className={`p-4 sm:p-5 flex-row items-start gap-3.5 sm:gap-4 shadow-[0_1px_2px_rgba(11,18,32,0.04)] ${
                      priceChanged ? "bg-butter/40 border-amber/40" : ""
                    }`}
                  >
                    <Link
                      href={`/products/${item.slug}`}
                      className={`relative w-16 h-16 sm:w-20 sm:h-20 rounded-thumb ${tintClass} border border-fog shrink-0 overflow-hidden`}
                    >
                      <Image
                        src={live?.thumbnailUrl ?? item.thumbnailUrl}
                        alt={live?.title ?? item.title}
                        fill
                        sizes="(max-width: 639px) 64px, 80px"
                        className="object-cover"
                      />
                      <div
                        className="absolute top-0 right-0 flex flex-col items-end pointer-events-none"
                        aria-hidden="true"
                      >
                        <div className="flex">
                          <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-snow" />
                          <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-snow" />
                        </div>
                        <div className="flex">
                          <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-snow" />
                        </div>
                      </div>
                    </Link>

                    <div className="flex-1 min-w-0 flex flex-col gap-1">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <h2 className="font-label text-label-md sm:font-h4 sm:text-h4 text-midnight leading-snug">
                            <Link
                              href={`/products/${item.slug}`}
                              className="hover:text-iris transition-colors duration-micro"
                            >
                              {live?.title ?? item.title}
                            </Link>
                          </h2>
                          <span className="font-caption text-caption text-slate">
                            by {item.sellerName}
                          </span>
                        </div>

                        <div className="text-right shrink-0 flex flex-col items-end">
                          {priceChanged ? (
                            <span className="font-price text-caption text-slate line-through tabular-nums">
                              {formatPaisa(item.unitPrice)}
                            </span>
                          ) : null}
                          <span className="font-price text-price-md text-midnight tabular-nums">
                            {formatPaisa(displayPrice)}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center justify-between pt-1.5">
                        <span
                          className={`inline-flex items-center h-6 px-2.5 rounded-full ${tintClass} border border-fog font-label text-label-sm text-midnight`}
                        >
                          {item.fileType}
                        </span>

                        <button
                          type="button"
                          disabled={isSubmitting}
                          onClick={() => removeItem(item.productId)}
                          className="min-h-[44px] sm:min-h-0 px-2 sm:px-0 font-label text-label-sm text-iris hover:underline disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-iris rounded"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          </section>

          {/* Desktop sticky summary */}
          <CheckoutSummaryCard
            subtotal={subtotal}
            discountAmount={discountAmount}
            finalAmount={finalAmount}
            canPay={canPay}
            isLoadingPreview={isLoadingPreview}
            isSubmitting={isSubmitting}
            disabledHint={previewError}
            couponInput={couponInput}
            onCouponInputChange={(value) => {
              setCouponInput(value);
              if (couponError) setCouponError(null);
            }}
            appliedCoupon={appliedCoupon}
            couponError={couponError}
            isApplyingCoupon={isApplyingCoupon}
            onApplyCoupon={handleApplyCoupon}
            onRemoveCoupon={handleRemoveCoupon}
            onPay={handlePaySecurely}
          />
        </div>
      )}
    </main>
  );
}