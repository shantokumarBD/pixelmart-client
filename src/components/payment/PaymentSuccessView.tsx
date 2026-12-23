"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Check,
  Clock,
  Copy,
  Download,
  Info,
  Loader2,
  ReceiptText,
  ShieldCheck,
} from "lucide-react";
import { getCheckoutStatusAction } from "@/actions/orders";
import { useCart } from "@/components/cart/CartProvider";
import { PaymentReceiptModal } from "@/components/payment/PaymentReceiptModal";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ROUTES, type DigitalFileType } from "@/constants/domain";
import { formatPaisa } from "@/lib/format";
import type { CheckoutStatusData } from "@/validations/order";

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

const MAX_POLL_ATTEMPTS = 10;
const POLL_INTERVAL_MS = 2000;

interface PaymentSuccessViewProps {
  initialStatus: CheckoutStatusData;
  sessionId: string;
}

export function PaymentSuccessView({
  initialStatus,
  sessionId,
}: PaymentSuccessViewProps) {
  const router = useRouter();
  const { items: cartItems, clearCart } = useCart();

  const [statusData, setStatusData] =
    useState<CheckoutStatusData>(initialStatus);
  const [pollCount, setPollCount] = useState(0);
  const [copied, setCopied] = useState(false);
  const [showReceipt, setShowReceipt] = useState(false);

  const paymentStatus = statusData.payment.status;
  const order = statusData.order;

  useEffect(() => {
    if (paymentStatus === "PAID" && cartItems.length > 0) {
      clearCart();
    }
  }, [paymentStatus, cartItems.length, clearCart]);

  useEffect(() => {
    if (paymentStatus !== "PENDING" || pollCount >= MAX_POLL_ATTEMPTS) {
      return;
    }

    let cancelled = false;
    const timer = setTimeout(async () => {
      const res = await getCheckoutStatusAction(sessionId);
      if (cancelled) return;

      if (res.success) {
        const nextStatus = res.data.payment.status;
        if (nextStatus === "FAILED") {
          router.replace(
            `${ROUTES.paymentFailed}?session_id=${encodeURIComponent(sessionId)}`
          );
          return;
        }
        if (nextStatus === "CANCELLED") {
          router.replace(
            `${ROUTES.paymentCancelled}?session_id=${encodeURIComponent(sessionId)}`
          );
          return;
        }
        setStatusData(res.data);
      }

      setPollCount((prev) => prev + 1);
    }, POLL_INTERVAL_MS);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [paymentStatus, pollCount, sessionId, router]);

  async function handleCopyOrderCode() {
    try {
      await navigator.clipboard.writeText(order.orderCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard unavailable
    }
  }

  // State: Waiting or Timeout while webhook settles
  if (paymentStatus === "PENDING") {
    const timedOut = pollCount >= MAX_POLL_ATTEMPTS;

    return (
      <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12 py-10 sm:py-14 flex items-center justify-center">
        <Card className="w-full max-w-[560px] p-6 sm:p-8 shadow-[0_12px_32px_-12px_rgba(11,18,32,0.08)] items-center text-center gap-6">
          {timedOut ? (
            <>
              <div className="w-20 h-20 rounded-full bg-butter border border-amber/40 flex items-center justify-center">
                <Clock
                  size={34}
                  strokeWidth={1.75}
                  className="text-midnight"
                  aria-hidden="true"
                />
              </div>

              <div className="flex flex-col gap-2">
                <h1 className="font-h2 text-h2 text-midnight">
                  This is taking longer than usual. Your payment is safe.
                </h1>
                <p className="font-body text-body-sm sm:text-body text-slate">
                  Your payment provider is still finalizing confirmation. As
                  soon as it clears, your files will unlock in your account.
                </p>
              </div>

              <div className="w-full bg-chalk border border-fog rounded-input px-4 py-3 flex items-center justify-between">
                <span className="font-label text-label-sm text-slate">
                  Order code
                </span>
                <span className="font-body font-bold text-body-sm text-midnight tabular-nums">
                  {order.orderCode}
                </span>
              </div>

              <div className="w-full rounded-input bg-sky/60 border border-fog px-4 py-3 flex items-start gap-2.5 text-left">
                <ShieldCheck
                  size={18}
                  strokeWidth={1.75}
                  className="text-iris shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <span className="font-caption text-caption text-midnight">
                  You will not be charged twice. Check your purchases page in a
                  moment to access your downloads.
                </span>
              </div>

              <div className="w-full flex flex-col sm:flex-row items-center gap-3 pt-1">
                <Link
                  href={ROUTES.buyerPurchases}
                  className={buttonVariants({
                    className: "w-full sm:flex-1 h-12",
                  })}
                >
                  <ReceiptText
                    size={18}
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  <span>Check my orders</span>
                </Link>
                <Link
                  href={ROUTES.explore}
                  className={buttonVariants({
                    variant: "outline",
                    className: "w-full sm:w-auto h-12 px-5",
                  })}
                >
                  Continue browsing
                </Link>
              </div>
            </>
          ) : (
            <>
              <div className="w-20 h-20 rounded-full bg-chalk border border-fog flex items-center justify-center">
                <Loader2
                  size={40}
                  strokeWidth={2}
                  className="text-iris animate-spin"
                  aria-hidden="true"
                />
              </div>

              <div className="flex flex-col gap-2">
                <h1 className="font-h2 text-h2 text-midnight">
                  Confirming your payment...
                </h1>
                <p className="font-body text-body-sm sm:text-body text-slate">
                  We’re verifying your transaction with Stripe and unlocking
                  your digital downloads.
                </p>
              </div>

              <div className="w-full flex flex-col gap-2">
                <div className="w-full h-2.5 rounded-full bg-chalk border border-fog overflow-hidden p-0.5">
                  <div className="h-full w-2/3 rounded-full bg-volt animate-pulse" />
                </div>
                <div className="flex items-center justify-between font-caption text-caption text-slate tabular-nums">
                  <span>Verifying webhook</span>
                  <span>
                    Check {Math.min(pollCount + 1, MAX_POLL_ATTEMPTS)} of{" "}
                    {MAX_POLL_ATTEMPTS}
                  </span>
                </div>
              </div>

              <div className="w-full bg-chalk border border-fog rounded-input px-4 py-3 flex items-center justify-between">
                <span className="font-label text-label-sm text-slate">
                  Order code
                </span>
                <span className="font-body font-bold text-body-sm text-midnight tabular-nums">
                  {order.orderCode}
                </span>
              </div>

              <div
                role="status"
                className="w-full rounded-input bg-butter border border-amber/40 px-4 py-3 flex items-center justify-center gap-2"
              >
                <Info
                  size={18}
                  strokeWidth={1.75}
                  className="text-midnight shrink-0"
                  aria-hidden="true"
                />
                <span className="font-label text-label-sm text-midnight">
                  Do not close this page
                </span>
              </div>
            </>
          )}
        </Card>
      </main>
    );
  }

  // State: Confirmed PAID
  return (
    <>
      <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12 pt-6 pb-28 sm:py-14 flex items-center justify-center">
        <div className="relative w-full max-w-[780px] flex justify-center">
          {/* Scattered Pixel Confetti */}
          <div className="pointer-events-none select-none" aria-hidden="true">
            <span className="absolute -top-2 left-3 sm:top-6 sm:left-10 w-3 sm:w-3.5 h-3 sm:h-3.5 bg-volt rounded-sm z-20 sm:z-0" />
            <span className="absolute top-5 left-1 sm:top-16 sm:left-4 w-2 sm:w-2.5 h-2 sm:h-2.5 bg-iris rounded-sm z-20 sm:z-0" />
            <span className="hidden sm:block absolute top-2 left-20 w-2 h-2 bg-sky rounded-sm" />
            <span className="hidden sm:block absolute top-36 left-12 w-3 h-3 bg-sky rounded-sm" />

            <span className="absolute -top-1 right-4 sm:top-4 sm:right-14 w-3 sm:w-3.5 h-3 sm:h-3.5 bg-iris rounded-sm z-20 sm:z-0" />
            <span className="absolute top-7 right-1.5 sm:top-14 sm:right-6 w-2.5 h-2.5 bg-volt rounded-sm z-20 sm:z-0" />
            <span className="hidden sm:block absolute top-28 right-12 w-3 h-3 bg-sky rounded-sm" />

            <span className="hidden sm:block absolute bottom-24 left-8 w-3 h-3 bg-volt rounded-sm" />
            <span className="hidden sm:block absolute bottom-12 left-16 w-2.5 h-2.5 bg-sky rounded-sm" />
            <span className="hidden sm:block absolute bottom-14 right-16 w-3.5 h-3.5 bg-volt rounded-sm" />
            <span className="hidden sm:block absolute bottom-28 right-8 w-3 h-3 bg-sky rounded-sm" />
          </div>

          <Card className="relative z-10 w-full max-w-[560px] p-5 sm:p-8 shadow-[0_12px_32px_-12px_rgba(11,18,32,0.08)] gap-5 sm:gap-6">
            {/* Header */}
            <div className="flex flex-col items-center text-center gap-3 sm:gap-3.5 pt-1 sm:pt-0">
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-volt border border-fog flex items-center justify-center shadow-[0_4px_14px_rgba(200,242,61,0.35)]">
                <Check
                  size={34}
                  strokeWidth={2.5}
                  className="text-midnight"
                  aria-hidden="true"
                />
              </div>
              <div className="flex flex-col gap-1 sm:gap-1.5">
                <h1 className="font-h2 sm:font-h1 text-h2 sm:text-h1 text-midnight">
                  Payment confirmed
                </h1>
                <p className="font-body text-body-sm sm:text-body text-slate">
                  Your digital assets are unlocked and ready for instant
                  download.
                </p>
              </div>
            </div>

            {/* Order Code */}
            <div className="bg-chalk border border-fog rounded-input pl-3.5 pr-1.5 py-1.5 sm:px-4 sm:py-3 flex items-center justify-between gap-2 sm:gap-3">
              <div className="flex flex-col sm:flex-row sm:items-center sm:gap-2.5 min-w-0">
                <span className="font-caption sm:font-label text-caption sm:text-label-sm text-slate">
                  Order code
                </span>
                <span className="font-body font-bold text-body-sm sm:text-body text-midnight tabular-nums truncate">
                  {order.orderCode}
                </span>
              </div>

              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleCopyOrderCode}
                className="min-h-[44px] sm:min-h-9 px-3.5 text-iris shrink-0"
              >
                {copied ? (
                  <>
                    <Check size={15} strokeWidth={2} aria-hidden="true" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy size={15} strokeWidth={1.75} aria-hidden="true" />
                    <span>Copy</span>
                  </>
                )}
              </Button>
            </div>

            {/* Purchased Items */}
            <div className="flex flex-col gap-2.5">
              <div className="flex items-center justify-between">
                <span className="font-label text-label-md text-midnight">
                  Purchased items
                </span>
                <span className="font-caption text-caption text-slate tabular-nums">
                  {order.items.length}{" "}
                  {order.items.length === 1 ? "asset" : "assets"}
                </span>
              </div>

              <ul
                className="flex flex-col gap-2.5"
                aria-label="Purchased items"
              >
                {order.items.map((item) => {
                  const tintClass =
                    FILE_TYPE_TINTS[item.fileTypeSnapshot] ?? "bg-lilac";

                  return (
                    <li
                      key={item.productId}
                      className="bg-chalk border border-fog rounded-input p-3 flex items-center gap-3 sm:gap-3.5"
                    >
                      <div
                        className={`relative w-12 h-12 rounded-thumb ${tintClass} border border-fog shrink-0 overflow-hidden`}
                      >
                        <Image
                          src={item.thumbnailSnapshot}
                          alt={item.titleSnapshot}
                          fill
                          sizes="48px"
                          className="object-cover"
                        />
                        <div
                          className="absolute top-0 right-0 flex flex-col items-end pointer-events-none"
                          aria-hidden="true"
                        >
                          <div className="flex">
                            <span className="w-1.5 h-1.5 bg-snow" />
                            <span className="w-1.5 h-1.5 bg-snow" />
                          </div>
                          <div className="flex">
                            <span className="w-1.5 h-1.5 bg-snow" />
                          </div>
                        </div>
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="font-label text-label-sm sm:text-label-md text-midnight truncate">
                          {item.titleSnapshot}
                        </div>
                        <div className="font-caption text-caption text-slate">
                          {item.fileTypeSnapshot}
                        </div>
                      </div>

                      <span className="font-price font-semibold text-body-sm text-midnight tabular-nums shrink-0">
                        {formatPaisa(item.unitPrice)}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* Total Paid */}
            <div className="border-t border-fog pt-3.5 sm:pt-4 flex flex-col gap-1.5">
              {order.discountAmount > 0 ? (
                <div className="flex items-center justify-between text-caption">
                  <span className="text-slate">Product discount applied</span>
                  <span className="font-price font-semibold text-midnight tabular-nums">
                    -{formatPaisa(order.discountAmount)}
                  </span>
                </div>
              ) : null}

              <div className="flex items-baseline justify-between">
                <span className="font-label text-label-md text-midnight">
                  Total paid
                </span>
                <span className="font-price font-extrabold text-[22px] sm:text-[24px] leading-tight text-midnight tabular-nums">
                  {formatPaisa(order.finalAmount)}
                </span>
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href={ROUTES.buyerPurchases}
                className={`hidden sm:inline-flex ${buttonVariants({
                  className: "flex-1 h-12 px-6",
                })}`}
              >
                <Download size={18} strokeWidth={1.75} aria-hidden="true" />
                <span>Go to My Downloads</span>
              </Link>

              <Button
                type="button"
                variant="outline"
                onClick={() => setShowReceipt(true)}
                className="w-full sm:w-auto h-11 sm:h-12 px-4 shrink-0"
              >
                <ReceiptText size={16} strokeWidth={1.75} aria-hidden="true" />
                <span>Payment receipt</span>
              </Button>

              <Link
                href={ROUTES.explore}
                className={buttonVariants({
                  variant: "outline",
                  className: "w-full sm:w-auto h-11 sm:h-12 px-5 shrink-0",
                })}
              >
                Continue browsing
              </Link>
            </div>
          </Card>
        </div>
      </main>

      {/* Mobile Sticky Bottom Action Bar */}
      <div className="sm:hidden fixed inset-x-0 bottom-0 z-30 bg-snow border-t border-fog px-4 py-3 shadow-[0_-8px_24px_-8px_rgba(11,18,32,0.10)] flex items-center justify-between gap-3">
        <div className="flex flex-col shrink-0">
          <span className="font-caption text-caption text-slate">
            Total paid
          </span>
          <span className="font-price font-extrabold text-[20px] leading-tight text-midnight tabular-nums">
            {formatPaisa(order.finalAmount)}
          </span>
        </div>

        <Link
          href={ROUTES.buyerPurchases}
          className={buttonVariants({ className: "flex-1 min-h-[48px] px-5" })}
        >
          <Download size={18} strokeWidth={1.75} aria-hidden="true" />
          <span>Go to My Downloads</span>
        </Link>
      </div>

      <PaymentReceiptModal
        open={showReceipt}
        onClose={() => setShowReceipt(false)}
        receipt={{
          orderCode: order.orderCode,
          paidAt: order.paidAt,
          subtotal: order.subtotal,
          discountAmount: order.discountAmount,
          finalAmount: order.finalAmount,
          currency: order.currency,
          items: order.items.map((item) => ({
            productId: item.productId,
            title: item.titleSnapshot,
            fileType: item.fileTypeSnapshot,
            unitPrice: item.unitPrice,
          })),
        }}
      />
    </>
  );
}