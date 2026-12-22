"use client";

import { ExternalLink, ShieldCheck, X } from "lucide-react";
import { StatusBadge } from "@/components/dashboard/StatusBadge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useEscapeKey } from "@/hooks/useEscapeKey";
import { formatDate, formatPaisa } from "@/lib/format";
import type { AdminPayment } from "@/validations/analytics";

interface PaymentDetailsModalProps {
  payment: AdminPayment;
  onClose: () => void;
}

export function PaymentDetailsModal({
  payment,
  onClose,
}: PaymentDetailsModalProps) {
  useEscapeKey(true, onClose);

  const orderInfo =
    payment.orderId && typeof payment.orderId === "object"
      ? payment.orderId
      : null;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-midnight/50 flex items-center justify-center p-4"
    >
      <Card
        role="dialog"
        aria-modal="true"
        aria-labelledby="payment-details-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg p-0 gap-0 shadow-[0_24px_48px_-12px_rgba(11,18,32,0.28)] max-h-[90vh] flex flex-col overflow-hidden"
      >
        <div className="p-5 sm:p-6 border-b border-fog flex items-start justify-between gap-3 shrink-0">
          <div className="flex flex-col gap-1.5 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2
                id="payment-details-modal-title"
                className="font-heading text-h3 text-midnight"
              >
                {orderInfo ? `Order #${orderInfo.orderCode}` : "Payment Details"}
              </h2>
              <StatusBadge status={payment.status} />
            </div>
            <span className="text-xs text-slate tabular-nums">
              {orderInfo ? `${orderInfo.buyerEmail} · ` : ""}
              {formatDate(payment.validatedAt ?? payment.createdAt)}
            </span>
          </div>

          <Button
            type="button"
            variant="outline"
            size="icon-sm"
            aria-label="Close payment details"
            onClick={onClose}
            className="bg-chalk hover:bg-fog shrink-0"
          >
            <X size={18} strokeWidth={1.75} aria-hidden="true" />
          </Button>
        </div>

        <div className="p-5 sm:p-6 flex-1 overflow-y-auto flex flex-col gap-4">
          <dl className="grid grid-cols-2 gap-3 rounded-input bg-chalk border border-fog p-4 text-xs">
            <div>
              <dt className="text-slate">Gateway</dt>
              <dd className="font-semibold text-midnight mt-0.5">
                {payment.gateway}
              </dd>
            </div>
            <div>
              <dt className="text-slate">Amount</dt>
              <dd className="font-bold text-midnight tabular-nums mt-0.5">
                {formatPaisa(payment.amount)} ({payment.currency})
              </dd>
            </div>
            <div className="col-span-2">
              <dt className="text-slate">Stripe Session ID</dt>
              <dd className="font-mono text-[11px] text-midnight break-all mt-0.5">
                {payment.stripeSessionId}
              </dd>
            </div>
            {payment.stripeDetails?.eventId ? (
              <div className="col-span-2">
                <dt className="text-slate">Stripe Event ID</dt>
                <dd className="font-mono text-[11px] text-midnight break-all mt-0.5">
                  {payment.stripeDetails.eventId}
                </dd>
              </div>
            ) : null}
            <div>
              <dt className="text-slate">Card Brand &amp; Last 4</dt>
              <dd className="font-semibold text-midnight capitalize mt-0.5 tabular-nums">
                {payment.stripeDetails?.cardBrand
                  ? `${payment.stripeDetails.cardBrand} •••• ${payment.stripeDetails.cardLast4 ?? ""}`
                  : "—"}
              </dd>
            </div>
            <div>
              <dt className="text-slate">Validated Date</dt>
              <dd className="font-semibold text-midnight tabular-nums mt-0.5">
                {payment.validatedAt ? formatDate(payment.validatedAt) : "Not yet"}
              </dd>
            </div>
          </dl>

          {payment.stripeDetails?.receiptUrl ? (
            <a
              href={payment.stripeDetails.receiptUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-iris hover:underline self-start"
            >
              <span>Open Stripe Receipt</span>
              <ExternalLink size={14} strokeWidth={1.75} aria-hidden="true" />
            </a>
          ) : null}

          <div className="flex items-start gap-2 rounded-input bg-mint/40 border border-fog p-3 text-xs text-midnight">
            <ShieldCheck
              size={16}
              strokeWidth={1.75}
              className="text-midnight shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <span>
              Sanitized gateway metadata only — no cardholder, billing address, or CVV data is stored on PixelMart.
            </span>
          </div>
        </div>

        <div className="p-5 border-t border-fog bg-chalk/60 flex justify-end shrink-0">
          <Button type="button" variant="outline" onClick={onClose}>
            Close
          </Button>
        </div>
      </Card>
    </div>
  );
}