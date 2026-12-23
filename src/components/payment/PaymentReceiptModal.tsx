"use client";

import { CheckCircle2, Printer, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useEscapeKey } from "@/hooks/useEscapeKey";
import { formatDate, formatPaisa } from "@/lib/format";

export interface PaymentReceiptItem {
  productId: string;
  title: string;
  fileType: string;
  unitPrice: number;
}

export interface PaymentReceiptData {
  orderCode: string;
  paidAt: string | null;
  subtotal: number;
  discountAmount: number;
  finalAmount: number;
  currency: string;
  items: PaymentReceiptItem[];
}

interface PaymentReceiptModalProps {
  open: boolean;
  receipt: PaymentReceiptData;
  onClose: () => void;
}

export function PaymentReceiptModal({
  open,
  receipt,
  onClose,
}: PaymentReceiptModalProps) {
  useEscapeKey(open, onClose);

  if (!open) {
    return null;
  }

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-[70] flex items-center justify-center bg-midnight/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="payment-receipt-title"
    >
      <Card
        id="pixelmart-payment-receipt"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg border-fog bg-snow p-6 sm:p-8 shadow-2xl flex flex-col gap-5 max-h-[92vh] overflow-y-auto"
      >
        <div className="flex items-start justify-between gap-4 border-b border-fog pb-4">
          <div>
            <p className="font-heading text-xs font-bold uppercase tracking-widest text-slate">
              PixelMart Digital Marketplace
            </p>
            <h2
              id="payment-receipt-title"
              className="mt-1 font-heading text-2xl font-bold text-midnight"
            >
              Payment receipt
            </h2>
            <p className="mt-1 text-xs text-slate tabular-nums">
              Order #{receipt.orderCode}
              {receipt.paidAt ? ` · Paid on ${formatDate(receipt.paidAt)}` : ""}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="inline-flex items-center gap-1 rounded-full bg-success-tint px-3 py-1 text-xs font-extrabold uppercase tracking-wide text-success">
              <CheckCircle2 className="size-3.5" />
              Paid
            </span>

            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              className="no-print"
              aria-label="Close payment receipt"
              onClick={onClose}
            >
              <X className="size-4" />
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 rounded-input border border-fog bg-chalk p-3.5 text-xs">
          <div>
            <span className="text-slate">Gateway</span>
            <p className="mt-0.5 font-semibold text-midnight">
              Stripe Checkout
            </p>
          </div>
          <div>
            <span className="text-slate">Currency</span>
            <p className="mt-0.5 font-semibold text-midnight tabular-nums">
              {receipt.currency}
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <span className="font-heading text-xs font-bold uppercase tracking-wide text-slate">
            Items ({receipt.items.length})
          </span>

          <div className="divide-y divide-fog rounded-input border border-fog bg-snow">
            {receipt.items.map((item) => (
              <div
                key={item.productId}
                className="flex items-center justify-between gap-3 px-3.5 py-2.5 text-sm"
              >
                <div className="min-w-0">
                  <p className="font-semibold text-midnight truncate">
                    {item.title}
                  </p>
                  <p className="text-xs text-slate">{item.fileType}</p>
                </div>
                <span className="font-price font-bold text-midnight tabular-nums shrink-0">
                  {formatPaisa(item.unitPrice)}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="border-t border-fog pt-4 flex flex-col gap-1.5 text-sm">
          <div className="flex items-center justify-between text-slate">
            <span>Subtotal</span>
            <span className="tabular-nums">{formatPaisa(receipt.subtotal)}</span>
          </div>

          {receipt.discountAmount > 0 ? (
            <div className="flex items-center justify-between text-success">
              <span>Discount</span>
              <span className="tabular-nums">
                -{formatPaisa(receipt.discountAmount)}
              </span>
            </div>
          ) : null}

          <div className="mt-1 flex items-baseline justify-between border-t border-fog pt-2.5">
            <span className="font-heading font-bold text-midnight">
              Total paid
            </span>
            <span className="font-price text-xl font-extrabold text-midnight tabular-nums">
              {formatPaisa(receipt.finalAmount)}
            </span>
          </div>
        </div>

        <p className="text-[11px] leading-relaxed text-slate border-t border-fog pt-3">
          This is a non-tax digital payment receipt generated for your records.
          No sensitive cardholder, billing address, or CVV details are included.
        </p>

        <div className="no-print flex items-center justify-end gap-2 pt-1">
          <Button type="button" variant="outline" size="sm" onClick={onClose}>
            Close
          </Button>
          <Button type="button" size="sm" onClick={() => window.print()}>
            <Printer className="size-3.5" />
            Print / Save PDF
          </Button>
        </div>
      </Card>
    </div>
  );
}