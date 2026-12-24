"use client";

import { useState } from "react";
import {
  ChevronDown,
  Download,
  Loader2,
  Lock,
  ShieldCheck,
  Tag,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { formatPaisa } from "@/lib/format";
import type { AppliedCoupon } from "@/validations/order";

interface PromoCodeBoxProps {
  couponInput: string;
  onCouponInputChange: (value: string) => void;
  appliedCoupon: AppliedCoupon | null;
  couponError: string | null;
  isApplyingCoupon: boolean;
  disabled: boolean;
  onApplyCoupon: () => void;
  onRemoveCoupon: () => void;
}

function PromoCodeBox({
  couponInput,
  onCouponInputChange,
  appliedCoupon,
  couponError,
  isApplyingCoupon,
  disabled,
  onApplyCoupon,
  onRemoveCoupon,
}: PromoCodeBoxProps) {
  if (appliedCoupon) {
    return (
      <div className="rounded-input bg-mint/45 border border-fog px-3 py-2.5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <Tag
            size={14}
            strokeWidth={2}
            className="text-iris shrink-0"
            aria-hidden="true"
          />
          <span className="text-xs font-semibold text-midnight truncate">
            {appliedCoupon.code} ({appliedCoupon.discountPercent}% off) applied
          </span>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label="Remove promo coupon"
          disabled={disabled}
          onClick={onRemoveCoupon}
          className="shrink-0 h-7 w-7"
        >
          <X size={14} strokeWidth={1.75} aria-hidden="true" />
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center gap-2">
        <Input
          type="text"
          value={couponInput}
          onChange={(e) => onCouponInputChange(e.target.value.toUpperCase())}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              onApplyCoupon();
            }
          }}
          disabled={disabled || isApplyingCoupon}
          maxLength={24}
          aria-label="Promo coupon code"
          placeholder="Promo code (e.g. SAVE20)"
          className="h-10 bg-chalk text-sm uppercase"
        />
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={disabled || isApplyingCoupon || !couponInput.trim()}
          onClick={onApplyCoupon}
          className="h-10 px-4 shrink-0"
        >
          {isApplyingCoupon ? (
            <Loader2 size={14} className="animate-spin" aria-hidden="true" />
          ) : (
            "Apply"
          )}
        </Button>
      </div>
      {couponError ? (
        <p role="alert" className="text-xs font-medium text-error">
          {couponError}
        </p>
      ) : null}
    </div>
  );
}

interface CheckoutSummaryCardProps {
  subtotal: number;
  discountAmount: number;
  finalAmount: number;
  canPay: boolean;
  isLoadingPreview: boolean;
  isSubmitting: boolean;
  disabledHint: string | null;
  couponInput: string;
  onCouponInputChange: (value: string) => void;
  appliedCoupon: AppliedCoupon | null;
  couponError: string | null;
  isApplyingCoupon: boolean;
  onApplyCoupon: () => void;
  onRemoveCoupon: () => void;
  onPay: () => void;
}

export function CheckoutSummaryCard({
  subtotal,
  discountAmount,
  finalAmount,
  canPay,
  isLoadingPreview,
  isSubmitting,
  disabledHint,
  couponInput,
  onCouponInputChange,
  appliedCoupon,
  couponError,
  isApplyingCoupon,
  onApplyCoupon,
  onRemoveCoupon,
  onPay,
}: CheckoutSummaryCardProps) {
  const [mobileExpanded, setMobileExpanded] = useState(false);

  return (
    <>
      {/* Mobile Expandable Summary Accordion */}
      <section aria-label="Order summary" className="lg:hidden">
        <Card className="p-0 gap-0">
          <button
            type="button"
            aria-expanded={mobileExpanded}
            aria-controls="mobile-summary-details"
            onClick={() => setMobileExpanded((prev) => !prev)}
            className="w-full min-h-[56px] px-4 py-3.5 flex items-center justify-between gap-3 text-left active:bg-chalk transition-colors duration-micro focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-iris"
          >
            <div className="flex flex-col gap-0.5">
              <span className="font-label text-label-md text-midnight">
                Total{" "}
                <span className="font-price font-extrabold tabular-nums">
                  {formatPaisa(finalAmount)}
                </span>
              </span>
              <span className="font-caption text-caption text-slate">
                {appliedCoupon
                  ? `Coupon ${appliedCoupon.code} applied · Tap for details`
                  : "Tap to add promo code or see details"}
              </span>
            </div>
            <span
              className={`w-9 h-9 rounded-full bg-chalk text-midnight inline-flex items-center justify-center transition-transform duration-micro ${
                mobileExpanded ? "rotate-180" : ""
              }`}
              aria-hidden="true"
            >
              <ChevronDown size={20} strokeWidth={1.75} />
            </span>
          </button>

          {mobileExpanded ? (
            <div
              id="mobile-summary-details"
              className="px-4 pb-4 pt-3 border-t border-fog flex flex-col gap-3"
            >
              <PromoCodeBox
                couponInput={couponInput}
                onCouponInputChange={onCouponInputChange}
                appliedCoupon={appliedCoupon}
                couponError={couponError}
                isApplyingCoupon={isApplyingCoupon}
                disabled={isSubmitting || isLoadingPreview}
                onApplyCoupon={onApplyCoupon}
                onRemoveCoupon={onRemoveCoupon}
              />

              <div className="flex items-center justify-between text-body-sm">
                <span className="text-slate">Subtotal</span>
                <span className="font-price font-semibold text-midnight tabular-nums">
                  {formatPaisa(subtotal)}
                </span>
              </div>

              {discountAmount > 0 ? (
                <div className="flex items-center justify-between text-body-sm">
                  <span className="text-slate">
                    {appliedCoupon
                      ? `Discount (incl. ${appliedCoupon.code})`
                      : "Applicable discount"}
                  </span>
                  <span className="font-price font-semibold text-midnight tabular-nums">
                    -{formatPaisa(discountAmount)}
                  </span>
                </div>
              ) : null}

              <div className="rounded-input bg-chalk border border-fog px-3 py-2.5 flex items-center gap-2">
                <Download
                  size={16}
                  strokeWidth={1.75}
                  className="text-midnight shrink-0"
                  aria-hidden="true"
                />
                <span className="font-caption text-caption text-midnight">
                  Digital products. Download unlocks right after payment
                </span>
              </div>

              <div className="flex items-center justify-between pt-1">
                <span className="inline-flex items-center gap-1.5 font-caption text-caption text-slate">
                  <ShieldCheck
                    size={15}
                    strokeWidth={1.75}
                    className="text-midnight"
                    aria-hidden="true"
                  />
                  <span>Secured by Stripe</span>
                </span>
                <span className="font-caption text-caption text-slate">
                  Visa · Mastercard · Amex
                </span>
              </div>
            </div>
          ) : null}
        </Card>
      </section>

      {/* Desktop Sticky Summary Card */}
      <aside aria-label="Order summary" className="hidden lg:block lg:col-span-5 sticky top-24">
        <Card className="p-6 gap-5 shadow-[0_8px_24px_-8px_rgba(11,18,32,0.08)]">
          <h2 className="font-h3 text-h3 text-midnight">Order summary</h2>

          <PromoCodeBox
            couponInput={couponInput}
            onCouponInputChange={onCouponInputChange}
            appliedCoupon={appliedCoupon}
            couponError={couponError}
            isApplyingCoupon={isApplyingCoupon}
            disabled={isSubmitting || isLoadingPreview}
            onApplyCoupon={onApplyCoupon}
            onRemoveCoupon={onRemoveCoupon}
          />

          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between text-body-sm">
              <span className="text-slate">Subtotal</span>
              <span className="font-price font-semibold text-midnight tabular-nums">
                {formatPaisa(subtotal)}
              </span>
            </div>

            {discountAmount > 0 ? (
              <div className="flex items-center justify-between text-body-sm">
                <span className="text-slate">
                  {appliedCoupon
                    ? `Discount (incl. ${appliedCoupon.code})`
                    : "Applicable discount"}
                </span>
                <span className="font-price font-semibold text-midnight tabular-nums">
                  -{formatPaisa(discountAmount)}
                </span>
              </div>
            ) : null}

            <div className="flex items-baseline justify-between pt-4 border-t border-fog">
              <span className="font-h4 text-h4 text-midnight">Final amount</span>
              <span className="font-price font-extrabold text-[32px] leading-none text-midnight tabular-nums">
                {formatPaisa(finalAmount)}
              </span>
            </div>
          </div>

          <div className="rounded-input bg-chalk border border-fog px-3.5 py-3 flex items-center gap-2.5">
            <Download
              size={18}
              strokeWidth={1.75}
              className="text-midnight shrink-0"
              aria-hidden="true"
            />
            <span className="font-body text-body-sm text-midnight">
              Digital products. Download unlocks right after payment
            </span>
          </div>

          <Button
            type="button"
            disabled={!canPay || isLoadingPreview || isSubmitting}
            onClick={onPay}
            className="w-full h-12"
          >
            {isSubmitting ? (
              <>
                <Loader2
                  size={18}
                  strokeWidth={1.75}
                  className="animate-spin"
                  aria-hidden="true"
                />
                <span>Redirecting to secure payment...</span>
              </>
            ) : (
              <>
                <Lock size={18} strokeWidth={1.75} aria-hidden="true" />
                <span>
                  {isLoadingPreview
                    ? "Verifying prices..."
                    : `Pay ${formatPaisa(finalAmount)}`}
                </span>
              </>
            )}
          </Button>

          {disabledHint ? (
            <p className="font-caption text-caption text-slate text-center">
              {disabledHint}
            </p>
          ) : (
            <div className="pt-1 flex items-center justify-between gap-3">
              <span className="inline-flex items-center gap-1.5 font-caption text-caption text-slate">
                <ShieldCheck
                  size={15}
                  strokeWidth={1.75}
                  className="text-midnight"
                  aria-hidden="true"
                />
                <span>Secured by Stripe</span>
              </span>
              <span className="font-caption text-caption text-slate">
                Visa · Mastercard · Amex
              </span>
            </div>
          )}
        </Card>
      </aside>

      {/* Mobile Sticky Bottom Pay Bar */}
      <div className="lg:hidden fixed inset-x-0 bottom-0 z-30 bg-snow border-t border-fog px-4 py-3 shadow-[0_-8px_24px_-8px_rgba(11,18,32,0.10)] flex items-center justify-between gap-4">
        <div className="flex flex-col shrink-0">
          <span className="font-caption text-caption text-slate">Final amount</span>
          <span className="font-price font-extrabold text-[22px] leading-tight text-midnight tabular-nums">
            {formatPaisa(finalAmount)}
          </span>
        </div>

        <Button
          type="button"
          disabled={!canPay || isLoadingPreview || isSubmitting}
          onClick={onPay}
          className="flex-1 h-12"
        >
          {isSubmitting ? (
            <>
              <Loader2
                size={18}
                strokeWidth={1.75}
                className="animate-spin"
                aria-hidden="true"
              />
              <span>Redirecting...</span>
            </>
          ) : (
            <>
              <Lock size={18} strokeWidth={1.75} aria-hidden="true" />
              <span>{isLoadingPreview ? "Checking..." : "Pay securely"}</span>
            </>
          )}
        </Button>
      </div>
    </>
  );
}