"use client";

import Image from "next/image";
import { useState } from "react";
import {
  Clock,
  Download,
  Loader2,
  Lock,
  ReceiptText,
  ShieldCheck,
  X,
} from "lucide-react";
import { StatusBadge } from "@/components/dashboard/StatusBadge";
import { PaymentReceiptModal } from "@/components/payment/PaymentReceiptModal";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useEscapeKey } from "@/hooks/useEscapeKey";
import { formatDate, formatPaisa } from "@/lib/format";
import type { MyOrder } from "@/validations/order";

export interface DownloadProgress {
  downloadCount: number;
  lastDownloadedAt: string;
}

interface OrderDetailsModalProps {
  order: MyOrder;
  activeDownloadKey: string | null;
  downloadUpdates: Record<string, DownloadProgress>;
  recentLinkKeys: Record<string, boolean>;
  onClose: () => void;
  onDownload: (orderId: string, productId: string) => Promise<void>;
}

export function OrderDetailsModal({
  order,
  activeDownloadKey,
  downloadUpdates,
  recentLinkKeys,
  onClose,
  onDownload,
}: OrderDetailsModalProps) {
  const [showReceipt, setShowReceipt] = useState(false);
  useEscapeKey(!showReceipt, onClose);

  const isPaid = order.paymentStatus === "PAID";

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-midnight/50 flex items-center justify-center p-4"
    >
      <Card
        role="dialog"
        aria-modal="true"
        aria-labelledby="order-details-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl p-0 gap-0 shadow-[0_24px_48px_-12px_rgba(11,18,32,0.28)] max-h-[90vh] flex flex-col overflow-hidden"
      >
        {/* Header */}
        <div className="p-5 sm:p-6 border-b border-fog flex items-start justify-between gap-3 shrink-0">
          <div className="flex flex-col gap-1.5 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2
                id="order-details-modal-title"
                className="font-heading text-h3 text-midnight tabular-nums"
              >
                Order #{order.orderCode}
              </h2>
              <StatusBadge status={order.paymentStatus} />
              <StatusBadge status={order.orderStatus} />
            </div>
            <span className="text-xs text-slate tabular-nums">
              Purchased on {formatDate(order.paidAt ?? order.createdAt)}
            </span>
          </div>

          <Button
            type="button"
            variant="outline"
            size="icon-sm"
            aria-label="Close order details"
            onClick={onClose}
            className="bg-chalk hover:bg-fog shrink-0"
          >
            <X size={18} strokeWidth={1.75} aria-hidden="true" />
          </Button>
        </div>

        {/* Scrollable Body */}
        <div className="p-5 sm:p-6 flex-1 overflow-y-auto flex flex-col gap-5">
          {/* Purchased Items */}
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <span className="font-heading text-eyebrow uppercase text-slate">
                Purchased Items ({order.items.length})
              </span>
              <span className="text-xs text-slate">
                {isPaid ? "Instant digital delivery" : "Unlocks after payment"}
              </span>
            </div>

            <div className="border border-fog rounded-card divide-y divide-fog bg-snow">
              {order.items.map((item) => {
                const key = `${order._id}:${item.productId}`;
                const isPreparing = activeDownloadKey === key;
                const updated = downloadUpdates[key];
                const count = updated?.downloadCount ?? item.downloadCount;
                const lastAt = updated?.lastDownloadedAt ?? item.lastDownloadedAt;
                const linkActive = Boolean(recentLinkKeys[key]);

                return (
                  <div key={item.productId} className="p-4 flex flex-col gap-2">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <Image
                          src={item.thumbnailSnapshot}
                          alt={item.titleSnapshot}
                          width={48}
                          height={48}
                          className="w-12 h-12 rounded-thumb object-cover border border-fog bg-chalk shrink-0"
                        />
                        <div className="flex flex-col gap-0.5 min-w-0">
                          <span className="text-sm font-semibold text-midnight truncate">
                            {item.titleSnapshot}
                          </span>
                          <div className="flex flex-wrap items-center gap-2 text-xs text-slate">
                            <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-lilac text-midnight font-semibold text-[11px]">
                              {item.fileTypeSnapshot}
                            </span>
                            <span className="font-bold text-midnight tabular-nums">
                              {formatPaisa(item.unitPrice)}
                            </span>
                            <span className="tabular-nums">
                              · {count} download{count === 1 ? "" : "s"}
                            </span>
                          </div>
                        </div>
                      </div>

                      {isPaid ? (
                        <Button
                          type="button"
                          size="sm"
                          disabled={isPreparing || activeDownloadKey !== null}
                          onClick={() => onDownload(order._id, item.productId)}
                          className={
                            isPreparing
                              ? "bg-butter text-midnight border border-fog hover:bg-butter cursor-wait"
                              : ""
                          }
                        >
                          {isPreparing ? (
                            <>
                              <Loader2
                                size={15}
                                strokeWidth={1.75}
                                className="animate-spin"
                                aria-hidden="true"
                              />
                              <span>Preparing link...</span>
                            </>
                          ) : (
                            <>
                              <Download
                                size={15}
                                strokeWidth={1.75}
                                aria-hidden="true"
                              />
                              <span>Download</span>
                            </>
                          )}
                        </Button>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 h-9 px-3 rounded-full bg-chalk border border-fog text-xs font-medium text-slate shrink-0">
                          <Lock size={13} strokeWidth={1.75} aria-hidden="true" />
                          <span>Locked</span>
                        </span>
                      )}
                    </div>

                    {linkActive ? (
                      <div className="flex items-center gap-1.5 pl-0 sm:pl-[60px] text-xs font-medium text-volt-deep">
                        <Clock size={14} strokeWidth={1.75} aria-hidden="true" />
                        <span>Secure link ready — expires in 2 minutes</span>
                      </div>
                    ) : lastAt ? (
                      <span className="pl-0 sm:pl-[60px] text-[11px] text-slate tabular-nums">
                        Last downloaded: {formatDate(lastAt)}
                      </span>
                    ) : null}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Transaction Information Card */}
          <div className="bg-chalk border border-fog rounded-card p-5 flex flex-col gap-4">
            <div className="flex items-center justify-between gap-2 border-b border-fog pb-3">
              <div className="flex items-center gap-2">
                <ShieldCheck
                  size={18}
                  strokeWidth={1.75}
                  className="text-midnight"
                  aria-hidden="true"
                />
                <h3 className="font-heading text-h4 text-midnight">
                  Transaction information
                </h3>
              </div>
              {isPaid ? (
                <span className="inline-flex items-center h-6 px-2.5 rounded-full bg-mint text-midnight text-xs font-semibold">
                  Verified
                </span>
              ) : null}
            </div>

            <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
              <div className="flex flex-col gap-0.5">
                <dt className="text-xs text-slate">Payment status</dt>
                <dd className="font-semibold text-midnight">
                  {order.paymentStatus}
                </dd>
              </div>
              <div className="flex flex-col gap-0.5">
                <dt className="text-xs text-slate">Payment gateway</dt>
                <dd className="font-semibold text-midnight">Stripe</dd>
              </div>
              <div className="flex flex-col gap-0.5">
                <dt className="text-xs text-slate">Currency</dt>
                <dd className="font-semibold text-midnight tabular-nums">
                  {order.currency}
                </dd>
              </div>
              <div className="flex flex-col gap-0.5">
                <dt className="text-xs text-slate">
                  {order.paidAt ? "Validation date" : "Created date"}
                </dt>
                <dd className="font-semibold text-midnight tabular-nums">
                  {formatDate(order.paidAt ?? order.createdAt)}
                </dd>
              </div>
            </dl>

            <p className="text-xs text-slate pt-3 border-t border-fog">
              No sensitive cardholder, billing address, or CVV details are stored on PixelMart.
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="p-5 sm:p-6 border-t border-fog bg-chalk/60 flex flex-wrap items-center justify-between gap-4 shrink-0">
          <div className="flex flex-col">
            <span className="text-xs text-slate">
              {order.discountAmount > 0
                ? `Total (saved ${formatPaisa(order.discountAmount)})`
                : isPaid
                  ? "Total paid"
                  : "Order total"}
            </span>
            <span className="font-heading text-h3 text-midnight tabular-nums">
              {formatPaisa(order.finalAmount)}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {isPaid ? (
              <Button
                type="button"
                size="sm"
                onClick={() => setShowReceipt(true)}
              >
                <ReceiptText size={15} strokeWidth={1.75} aria-hidden="true" />
                <span>Payment receipt</span>
              </Button>
            ) : null}

            <Button type="button" variant="outline" onClick={onClose}>
              Close
            </Button>
          </div>
        </div>
      </Card>

      {isPaid ? (
        <PaymentReceiptModal
          open={showReceipt}
          onClose={() => setShowReceipt(false)}
          receipt={{
            orderCode: order.orderCode,
            paidAt: order.paidAt ?? order.createdAt,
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
      ) : null}
    </div>
  );
}