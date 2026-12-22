"use client";

import Link from "next/link";
import {
  AlertCircle,
  Archive,
  ExternalLink,
  Star,
  Trash2,
  X,
} from "lucide-react";
import type { SellerProductItem } from "@/actions/sellerProducts";
import { StatusBadge } from "@/components/dashboard/StatusBadge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ROUTES } from "@/constants/domain";
import { useEscapeKey } from "@/hooks/useEscapeKey";
import { formatDate, formatFileSize, formatPaisa } from "@/lib/format";
import Image from "next/image";

interface SellerProductManageModalProps {
  product: SellerProductItem;
  isSubmitting: boolean;
  onClose: () => void;
  onArchive: () => Promise<boolean>;
  onDelete: () => Promise<boolean>;
}

export function SellerProductManageModal({
  product,
  isSubmitting,
  onClose,
  onArchive,
  onDelete,
}: SellerProductManageModalProps) {
  useEscapeKey(true, onClose);

  const effectivePrice = product.discountPrice ?? product.price;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-midnight/50 flex items-center justify-center p-4"
    >
      <Card
        role="dialog"
        aria-modal="true"
        aria-labelledby="seller-product-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg p-0 gap-0 shadow-[0_24px_48px_-12px_rgba(11,18,32,0.28)] max-h-[90vh]"
      >
        {/* Header */}
        <div className="p-6 border-b border-fog flex items-start justify-between gap-3">
          <div className="flex items-start gap-3.5 min-w-0">
            <div className="w-14 h-14 rounded-thumb bg-lilac border border-fog overflow-hidden shrink-0">
              { }
              <Image
                src={product.thumbnailUrl}
                alt={product.title}
                width={56}
                height={56}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="flex flex-col gap-1 min-w-0">
              <StatusBadge status={product.status} />
              <h2
                id="seller-product-modal-title"
                className="font-heading text-h3 text-midnight leading-snug"
              >
                {product.title}
              </h2>
              <span className="text-xs text-slate">
                {product.categoryName} · {product.fileType} (
                {formatFileSize(product.fileSizeBytes)})
              </span>
            </div>
          </div>

          <Button
            type="button"
            variant="outline"
            size="icon-sm"
            aria-label="Close modal"
            onClick={onClose}
            className="bg-chalk hover:bg-fog"
          >
            <X size={18} strokeWidth={1.75} aria-hidden="true" />
          </Button>
        </div>

        {/* Body */}
        <div className="p-6 flex flex-col gap-4 overflow-y-auto">
          {product.status === "REJECTED" && product.rejectionReason ? (
            <div className="bg-error-tint/60 border border-error/30 rounded-input p-4 flex items-start gap-2.5">
              <AlertCircle
                size={18}
                strokeWidth={1.75}
                className="text-error shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <div className="flex flex-col gap-1">
                <span className="text-xs font-semibold text-error">
                  Rejected by admin
                </span>
                <p className="text-sm text-midnight leading-relaxed">
                  {product.rejectionReason}
                </p>
              </div>
            </div>
          ) : null}

          <div className="grid grid-cols-3 gap-3">
            <div className="bg-chalk border border-fog rounded-input p-3 flex flex-col gap-1">
              <span className="text-xs text-slate">Price</span>
              <span className="text-sm font-bold text-midnight tabular-nums">
                {formatPaisa(effectivePrice)}
              </span>
            </div>
            <div className="bg-chalk border border-fog rounded-input p-3 flex flex-col gap-1">
              <span className="text-xs text-slate">Sales</span>
              <span className="text-sm font-bold text-midnight tabular-nums">
                {product.totalSales}
              </span>
            </div>
            <div className="bg-chalk border border-fog rounded-input p-3 flex flex-col gap-1">
              <span className="text-xs text-slate">Rating</span>
              <span className="inline-flex items-center gap-1 text-sm font-bold text-midnight tabular-nums">
                <Star
                  size={14}
                  className="text-amber fill-amber"
                  aria-hidden="true"
                />
                {product.reviewCount > 0
                  ? `${product.averageRating.toFixed(1)} (${product.reviewCount})`
                  : "—"}
              </span>
            </div>
          </div>

          <p className="text-xs text-slate">
            Created on {formatDate(product.createdAt)}. Deleting a product with
            existing paid orders automatically archives it so buyers keep file
            access.
          </p>
        </div>

        {/* Footer Actions */}
        <div className="p-6 border-t border-fog bg-chalk/60 flex flex-wrap items-center gap-2.5">
          {product.status === "APPROVED" ? (
            <Link
              href={ROUTES.productDetails(product.slug)}
              className={buttonVariants({ variant: "outline", size: "sm" })}
            >
              <ExternalLink size={15} strokeWidth={1.75} aria-hidden="true" />
              <span>View Storefront</span>
            </Link>
          ) : null}

          {product.status !== "ARCHIVED" ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isSubmitting}
              onClick={onArchive}
            >
              <Archive size={15} strokeWidth={1.75} aria-hidden="true" />
              <span>{isSubmitting ? "Working..." : "Archive"}</span>
            </Button>
          ) : null}

          <Button
            type="button"
            variant="destructive"
            size="sm"
            disabled={isSubmitting}
            onClick={onDelete}
            className="ml-auto"
          >
            <Trash2 size={15} strokeWidth={1.75} aria-hidden="true" />
            <span>{isSubmitting ? "Removing..." : "Delete"}</span>
          </Button>
        </div>
      </Card>
    </div>
  );
}