"use client";

import Link from "next/link";
import { RefreshCw, ShieldCheck, X } from "lucide-react";
import { useCart } from "@/components/cart/CartProvider";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ROUTES } from "@/constants/domain";

interface PaymentFailedViewProps {
  orderCode: string | null;
}

export function PaymentFailedView({ orderCode }: PaymentFailedViewProps) {
  const { openCart } = useCart();

  return (
    <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12 py-10 sm:py-14 flex items-center justify-center">
      <Card className="w-full max-w-[560px] p-6 sm:p-8 shadow-[0_12px_32px_-12px_rgba(11,18,32,0.08)] gap-6">
        {/* Error Circle + Headline */}
        <div className="flex flex-col items-center text-center gap-3.5">
          <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-error flex items-center justify-center shadow-[0_6px_18px_rgba(220,38,38,0.22)]">
            <X
              size={32}
              strokeWidth={2.5}
              className="text-white"
              aria-hidden="true"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <h1 className="font-h2 sm:font-h1 text-h2 sm:text-h1 text-midnight">
              Payment failed
            </h1>
            <p className="font-body text-body-sm sm:text-body text-slate">
              Your payment session expired or could not be completed.
            </p>
          </div>
        </div>

        {/* Order Code */}
        {orderCode ? (
          <div className="bg-chalk border border-fog rounded-input px-4 py-3 flex items-center justify-between gap-3">
            <span className="font-label text-label-sm text-slate">
              Order code
            </span>
            <span className="font-body font-bold text-body-sm sm:text-body text-midnight tabular-nums">
              {orderCode}
            </span>
          </div>
        ) : null}

        {/* Reassurance Banner */}
        <div
          role="status"
          className="rounded-input bg-error-tint border border-error/20 px-4 py-3 flex items-center gap-2.5"
        >
          <ShieldCheck
            size={18}
            strokeWidth={1.75}
            className="text-error shrink-0"
            aria-hidden="true"
          />
          <span className="font-label text-label-sm text-midnight">
            You have not been charged
          </span>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center gap-3 pt-1">
          <Link
            href={ROUTES.checkout}
            className={buttonVariants({
              className: "w-full sm:flex-1 h-12 px-6",
            })}
          >
            <RefreshCw size={18} strokeWidth={1.75} aria-hidden="true" />
            <span>Try again</span>
          </Link>

          <Button
            type="button"
            variant="outline"
            onClick={openCart}
            className="w-full sm:w-auto h-12 px-6 shrink-0"
          >
            Back to cart
          </Button>
        </div>
      </Card>
    </main>
  );
}