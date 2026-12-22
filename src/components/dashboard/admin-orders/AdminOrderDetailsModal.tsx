"use client";

import Image from "next/image";
import { X } from "lucide-react";
import { StatusBadge } from "@/components/dashboard/StatusBadge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useEscapeKey } from "@/hooks/useEscapeKey";
import { formatDate, formatPaisa } from "@/lib/format";
import type { AdminOrder } from "@/validations/analytics";

interface AdminOrderDetailsModalProps {
  order: AdminOrder;
  onClose: () => void;
}

export function AdminOrderDetailsModal({
  order,
  onClose,
}: AdminOrderDetailsModalProps) {
  useEscapeKey(true, onClose);

  const totalCommission = order.items.reduce(
    (sum, item) => sum + item.commissionAmount,
    0
  );
  const totalSellerNet = order.items.reduce(
    (sum, item) => sum + item.sellerNetAmount,
    0
  );

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-midnight/50 flex items-center justify-center p-4"
    >
      <Card
        role="dialog"
        aria-modal="true"
        aria-labelledby="admin-order-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl p-0 gap-0 shadow-[0_24px_48px_-12px_rgba(11,18,32,0.28)] max-h-[90vh] flex flex-col overflow-hidden"
      >
        <div className="p-5 sm:p-6 border-b border-fog flex items-start justify-between gap-3 shrink-0">
          <div className="flex flex-col gap-1.5 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2
                id="admin-order-modal-title"
                className="font-heading text-h3 text-midnight tabular-nums"
              >
                Order #{order.orderCode}
              </h2>
              <StatusBadge status={order.paymentStatus} />
              <StatusBadge status={order.orderStatus} />
            </div>
            <span className="text-xs text-slate">
              Buyer: {order.buyerEmail} ·{" "}
              {formatDate(order.paidAt ?? order.createdAt)}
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

        <div className="p-5 sm:p-6 flex-1 overflow-y-auto flex flex-col gap-5">
          <div className="border border-fog rounded-card divide-y divide-fog">
            {order.items.map((item) => (
              <div
                key={item.productId}
                className="p-4 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Image
                    src={item.thumbnailSnapshot}
                    alt={item.titleSnapshot}
                    width={44}
                    height={44}
                    className="w-11 h-11 rounded-thumb object-cover border border-fog bg-chalk shrink-0"
                  />
                  <div className="flex flex-col gap-0.5 min-w-0">
                    <span className="text-sm font-semibold text-midnight truncate">
                      {item.titleSnapshot}
                    </span>
                    <span className="text-xs text-slate tabular-nums">
                      {item.fileTypeSnapshot} · Fee:{" "}
                      {formatPaisa(item.commissionAmount)} · Seller:{" "}
                      {formatPaisa(item.sellerNetAmount)}
                    </span>
                  </div>
                </div>
                <span className="text-sm font-bold text-midnight tabular-nums shrink-0">
                  {formatPaisa(item.unitPrice)}
                </span>
              </div>
            ))}
          </div>

          <dl className="grid grid-cols-2 sm:grid-cols-4 gap-3 rounded-input bg-chalk border border-fog p-4 text-xs">
            <div>
              <dt className="text-slate">Subtotal</dt>
              <dd className="font-semibold text-midnight tabular-nums mt-0.5">
                {formatPaisa(order.subtotal)}
              </dd>
            </div>
            <div>
              <dt className="text-slate">Discount</dt>
              <dd className="font-semibold text-midnight tabular-nums mt-0.5">
                {formatPaisa(order.discountAmount)}
              </dd>
            </div>
            <div>
              <dt className="text-slate">Platform (10%)</dt>
              <dd className="font-semibold text-midnight tabular-nums mt-0.5">
                {formatPaisa(totalCommission)}
              </dd>
            </div>
            <div>
              <dt className="text-slate">Sellers (90%)</dt>
              <dd className="font-semibold text-midnight tabular-nums mt-0.5">
                {formatPaisa(totalSellerNet)}
              </dd>
            </div>
          </dl>
        </div>

        <div className="p-5 border-t border-fog bg-chalk/60 flex items-center justify-between shrink-0">
          <div className="flex flex-col">
            <span className="text-xs text-slate">Final Amount</span>
            <span className="font-heading text-h3 text-midnight tabular-nums">
              {formatPaisa(order.finalAmount)}
            </span>
          </div>
          <Button type="button" variant="outline" onClick={onClose}>
            Close
          </Button>
        </div>
      </Card>
    </div>
  );
}