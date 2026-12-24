"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { Archive, CheckCircle2, Trash2, X, XCircle } from "lucide-react";
import type { AdminProductItem } from "@/actions/adminProducts";
import { StatusBadge } from "@/components/dashboard/StatusBadge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { useEscapeKey } from "@/hooks/useEscapeKey";
import { formatFileSize, formatPaisa } from "@/lib/format";

interface AdminProductReviewDrawerProps {
  product: AdminProductItem;
  isSubmitting: boolean;
  onClose: () => void;
  onApprove: () => Promise<boolean>;
  onReject: (reason: string) => Promise<boolean>;
  onArchive: () => Promise<boolean>;
  onDelete: () => Promise<boolean>;
}

export function AdminProductReviewDrawer({
  product,
  isSubmitting,
  onClose,
  onApprove,
  onReject,
  onArchive,
  onDelete,
}: AdminProductReviewDrawerProps) {
  const [activePreviewIdx, setActivePreviewIdx] = useState(0);
  const [showRejectBox, setShowRejectBox] = useState(false);
  const [rejectionReason, setRejectionReason] = useState("");

  useEscapeKey(true, onClose);

  const previewImages = useMemo(() => {
    const list = [product.thumbnailUrl, ...(product.previewUrls ?? [])].filter(
      Boolean
    );
    return Array.from(new Set(list)).slice(0, 4);
  }, [product]);

  const activeImageUrl =
    previewImages[activePreviewIdx] ?? product.thumbnailUrl ?? "";

  const isPending = product.status === "PENDING";
  const canArchive = product.status !== "ARCHIVED";

  async function submitRejection() {
    const ok = await onReject(rejectionReason);
    if (ok) {
      setShowRejectBox(false);
      setRejectionReason("");
    }
  }

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-midnight/50 flex items-center justify-center p-4"
    >
      <Card
        role="dialog"
        aria-modal="true"
        aria-labelledby="admin-product-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg p-0 gap-0 shadow-[0_24px_48px_-12px_rgba(11,18,32,0.28)] max-h-[90vh] flex flex-col overflow-hidden"
      >
        {/* Header */}
        <div className="p-6 border-b border-fog flex items-start justify-between gap-3 shrink-0">
          <div className="flex flex-col gap-1.5 min-w-0">
            <StatusBadge status={product.status} />
            <h2
              id="admin-product-modal-title"
              className="font-heading text-h3 text-midnight leading-snug"
            >
              {product.title}
            </h2>
            <span className="text-sm text-slate">by {product.sellerName}</span>
          </div>

          <Button
            type="button"
            variant="outline"
            size="icon-sm"
            aria-label="Close product inspect modal"
            onClick={onClose}
            className="bg-chalk hover:bg-fog"
          >
            <X size={18} strokeWidth={1.75} aria-hidden="true" />
          </Button>
        </div>

        {/* Scrollable Body */}
        <div className="p-6 flex-1 overflow-y-auto flex flex-col gap-5">
          {activeImageUrl ? (
            <div className="flex flex-col gap-2.5">
              <div className="relative w-full aspect-[16/10] rounded-card bg-lilac border border-fog overflow-hidden">
                <Image
                  src={activeImageUrl}
                  alt={product.title}
                  fill
                  sizes="(max-width: 639px) 100vw, 512px"
                  className="object-cover"
                />
              </div>
              {previewImages.length > 1 ? (
                <div className="grid grid-cols-4 gap-2">
                  {previewImages.map((imgUrl, idx) => (
                    <button
                      key={imgUrl}
                      type="button"
                      onClick={() => setActivePreviewIdx(idx)}
                      className={`relative aspect-[16/10] rounded-input overflow-hidden border-2 cursor-pointer ${
                        activePreviewIdx === idx
                          ? "border-iris"
                          : "border-fog opacity-80 hover:opacity-100"
                      }`}
                    >
                      <Image
                        src={imgUrl}
                        alt={`Preview ${idx + 1}`}
                        fill
                        sizes="120px"
                        className="object-cover"
                      />
                    </button>
                  ))}
                </div>
              ) : null}
            </div>
          ) : null}

          <div className="grid grid-cols-2 gap-3">
            <div className="bg-chalk border border-fog rounded-input p-3.5 flex flex-col gap-1">
              <span className="text-xs text-slate">Price</span>
              <span className="font-heading text-h4 text-midnight tabular-nums">
                {formatPaisa(product.discountPrice ?? product.price)}
              </span>
            </div>
            <div className="bg-chalk border border-fog rounded-input p-3.5 flex flex-col gap-1">
              <span className="text-xs text-slate">File Type &amp; Size</span>
              <span className="text-xs font-semibold text-midnight tabular-nums">
                {product.fileType} · {formatFileSize(product.fileSizeBytes)}
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <span className="font-heading text-eyebrow uppercase text-slate">
              Description
            </span>
            <p className="text-sm text-midnight leading-relaxed bg-chalk border border-fog rounded-input p-3.5">
              {product.fullDescription || product.shortDescription}
            </p>
          </div>

          {product.tags.length > 0 ? (
            <div className="flex flex-col gap-2">
              <span className="font-heading text-eyebrow uppercase text-slate">
                Tags
              </span>
              <div className="flex flex-wrap gap-1.5">
                {product.tags.map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center h-7 px-3 rounded-full bg-chalk border border-fog text-xs text-midnight"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          ) : null}

          {product.status === "REJECTED" && product.rejectionReason ? (
            <div className="bg-error-tint/50 border border-error/30 rounded-input p-3.5 flex flex-col gap-1">
              <span className="text-xs font-semibold text-error">
                Rejection Reason
              </span>
              <p className="text-sm text-midnight">{product.rejectionReason}</p>
              <span className="text-xs text-slate pt-1">
                Waiting for the seller to edit and resubmit for review.
              </span>
            </div>
          ) : null}

          {isPending && showRejectBox ? (
            <div className="bg-error-tint/40 border border-error/30 rounded-card p-4 flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <Label
                  htmlFor="product-reject-reason"
                  className="text-xs font-semibold"
                >
                  Rejection Reason (required)
                </Label>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowRejectBox(false)}
                  className="h-7 px-2 text-xs text-slate"
                >
                  Cancel
                </Button>
              </div>
              <textarea
                id="product-reject-reason"
                rows={3}
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                placeholder="Explain why this product is rejected (min 5 chars)..."
                className="w-full rounded-input bg-snow border border-fog p-3 text-sm text-midnight placeholder:text-slate focus:outline-none focus:border-error focus:ring-2 focus:ring-error/30"
              />
              <Button
                type="button"
                variant="destructive"
                size="sm"
                disabled={isSubmitting}
                onClick={submitRejection}
              >
                <XCircle size={16} strokeWidth={1.75} aria-hidden="true" />
                <span>
                  {isSubmitting ? "Submitting..." : "Confirm Rejection"}
                </span>
              </Button>
            </div>
          ) : null}
        </div>

        {/* Footer Actions */}
        <div className="p-6 border-t border-fog bg-chalk/60 flex flex-wrap items-center gap-2.5 shrink-0">
          {isPending ? (
            <>
              <Button
                type="button"
                disabled={isSubmitting}
                onClick={onApprove}
                className="flex-1 min-w-[110px]"
              >
                <CheckCircle2 size={17} strokeWidth={1.75} aria-hidden="true" />
                <span>Approve</span>
              </Button>
              <Button
                type="button"
                variant="outline"
                disabled={isSubmitting}
                onClick={() => setShowRejectBox(true)}
                className="flex-1 min-w-[100px] border-error text-error hover:border-error hover:bg-error-tint"
              >
                <XCircle size={17} strokeWidth={1.75} aria-hidden="true" />
                <span>Reject</span>
              </Button>
            </>
          ) : null}

          {canArchive ? (
            <Button
              type="button"
              variant="outline"
              disabled={isSubmitting}
              onClick={onArchive}
              title="Archive product"
            >
              <Archive size={16} strokeWidth={1.75} aria-hidden="true" />
              <span>Archive</span>
            </Button>
          ) : null}

          <Button
            type="button"
            variant="destructive"
            disabled={isSubmitting}
            onClick={onDelete}
            className="ml-auto"
          >
            <Trash2 size={16} strokeWidth={1.75} aria-hidden="true" />
            <span>{isSubmitting ? "Removing..." : "Delete"}</span>
          </Button>
        </div>
      </Card>
    </div>
  );
}