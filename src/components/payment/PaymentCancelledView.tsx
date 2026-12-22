"use client";

import Link from "next/link";
import { ArrowRight, Pause, ShoppingBag } from "lucide-react";
import { useCart } from "@/components/cart/CartProvider";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ROUTES } from "@/constants/domain";
import { formatPaisa } from "@/lib/format";

interface PaymentCancelledViewProps {
  orderCode: string | null;
}

export function PaymentCancelledView({ orderCode }: PaymentCancelledViewProps) {
  const { items, isHydrated } = useCart();
  const totalAmount = items.reduce((sum, item) => sum + item.unitPrice, 0);

  return (
    <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12 py-10 sm:py-14 flex items-center justify-center">
      <Card className="w-full max-w-[560px] p-6 sm:p-8 shadow-[0_12px_32px_-12px_rgba(11,18,32,0.08)] gap-6">
        {/* Pause Circle + Headline */}
        <div className="flex flex-col items-center text-center gap-3.5">
          <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-chalk border border-fog flex items-center justify-center">
            <Pause
              size={32}
              strokeWidth={1.75}
              className="text-slate"
              aria-hidden="true"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <h1 className="font-h2 sm:font-h1 text-h2 sm:text-h1 text-midnight">
              Payment cancelled
            </h1>
            <p className="font-body text-body-sm sm:text-body text-slate">
              Your cart is still saved
            </p>
          </div>
        </div>

        {/* Order Code (when available) */}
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

        {/* Live Saved Cart Summary */}
        <div className="bg-chalk border border-fog rounded-input px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <ShoppingBag
              size={18}
              strokeWidth={1.75}
              className="text-slate shrink-0"
              aria-hidden="true"
            />
            <span className="font-label text-label-sm text-midnight truncate">
              {!isHydrated
                ? "Checking saved cart..."
                : items.length > 0
                  ? `${items.length} digital ${
                      items.length === 1 ? "asset" : "assets"
                    } ready`
                  : "Your cart is currently empty"}
            </span>
          </div>
          {isHydrated && items.length > 0 ? (
            <span className="font-price font-bold text-body text-midnight tabular-nums shrink-0">
              {formatPaisa(totalAmount)}
            </span>
          ) : null}
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center gap-3 pt-1">
          <Link
            href={items.length > 0 ? ROUTES.checkout : ROUTES.explore}
            className={buttonVariants({
              className: "w-full sm:flex-1 h-12 px-6",
            })}
          >
            <ArrowRight size={18} strokeWidth={1.75} aria-hidden="true" />
            <span>
              {items.length > 0 ? "Return to checkout" : "Explore products"}
            </span>
          </Link>

          <Link
            href={ROUTES.explore}
            className={buttonVariants({
              variant: "outline",
              className: "w-full sm:w-auto h-12 px-6 shrink-0",
            })}
          >
            Continue browsing
          </Link>
        </div>
      </Card>
    </main>
  );
}