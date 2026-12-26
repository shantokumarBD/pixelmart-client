"use client";

import { useState } from "react";
import { CheckCircle2, ExternalLink, X, XCircle } from "lucide-react";
import type { SellerVerificationItem } from "@/actions/adminSellers";
import { getUserInitials } from "@/components/dashboard/ManageUserModal";
import { StatusBadge } from "@/components/dashboard/StatusBadge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { useEscapeKey } from "@/hooks/useEscapeKey";
import { formatDate } from "@/lib/format";

interface SellerVerificationReviewModalProps {
  seller: SellerVerificationItem;
  isSubmitting: boolean;
  onClose: () => void;
  onApprove: () => Promise<boolean>;
  onReject: (reason: string) => Promise<boolean>;
}

function isSafeHttpUrl(url?: string | null): url is string {
  if (!url) return false;
  return url.startsWith("https://") || url.startsWith("http://");
}

export function SellerVerificationReviewModal({
  seller,
  isSubmitting,
  onClose,
  onApprove,
  onReject,
}: SellerVerificationReviewModalProps) {
  const [showRejectBox, setShowRejectBox] = useState(false);
  const [rejectionReason, setRejectionReason] = useState("");

  useEscapeKey(true, onClose);

  const verification = seller.sellerVerification;
  const isPending = verification.status === "PENDING";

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
        aria-labelledby="verification-review-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg max-h-[90dvh] p-0 gap-0 shadow-[0_24px_48px_-12px_rgba(11,18,32,0.28)] flex flex-col overflow-hidden"
      >
        <div className="p-4 sm:p-6 border-b border-fog flex items-start justify-between gap-3 shrink-0">
          <div className="flex items-start gap-3.5 min-w-0">
            <span className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-lilac border border-fog text-midnight text-sm font-semibold inline-flex items-center justify-center shrink-0">
              {getUserInitials(seller.name)}
            </span>
            <div className="flex flex-col gap-1 min-w-0">
              <StatusBadge status={verification.status} />
              <h2
                id="verification-review-modal-title"
                className="font-heading text-h3 text-midnight leading-snug"
              >
                {seller.name}
              </h2>
              <span className="text-sm text-slate truncate">
                {seller.email}
              </span>
            </div>
          </div>

          <Button
            type="button"
            variant="outline"
            size="icon-sm"
            aria-label="Close verification review modal"
            onClick={onClose}
            className="bg-chalk hover:bg-fog shrink-0"
          >
            <X size={18} strokeWidth={1.75} aria-hidden="true" />
          </Button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 sm:p-6 flex flex-col gap-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="bg-chalk border border-fog rounded-input p-3.5 flex flex-col gap-1 min-w-0">
              <span className="text-xs text-slate">Store Name</span>
              <span className="text-sm font-semibold text-midnight break-words">
                {seller.sellerApplication?.storeName ?? "—"}
              </span>
            </div>
            <div className="bg-chalk border border-fog rounded-input p-3.5 flex flex-col gap-1 min-w-0">
              <span className="text-xs text-slate">Submitted On</span>
              <span className="text-sm font-semibold text-midnight tabular-nums">
                {verification.submittedAt
                  ? formatDate(verification.submittedAt)
                  : formatDate(seller.createdAt)}
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold text-slate uppercase tracking-wider">
              Verification Document
            </span>
            {isSafeHttpUrl(verification.documentUrl) ? (
              <a
                href={verification.documentUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-between gap-2 rounded-thumb border border-fog bg-chalk px-4 py-3 text-sm font-semibold text-iris hover:bg-volt/20 transition-colors"
              >
                <span className="truncate">{verification.documentUrl}</span>
                <ExternalLink
                  size={16}
                  strokeWidth={1.75}
                  className="shrink-0"
                  aria-hidden="true"
                />
              </a>
            ) : (
              <p className="text-sm text-slate">No document URL provided.</p>
            )}
          </div>

          {verification.note ? (
            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-slate uppercase tracking-wider">
                Seller Note
              </span>
              <p className="text-sm text-midnight bg-chalk border border-fog rounded-thumb p-3.5 leading-relaxed">
                {verification.note}
              </p>
            </div>
          ) : null}

          {verification.status === "REJECTED" && verification.rejectionReason ? (
            <div className="rounded-thumb bg-error-tint/60 border border-error/30 p-3.5 text-sm text-midnight">
              <span className="font-semibold text-error">Rejection reason: </span>
              <span className="text-slate">{verification.rejectionReason}</span>
            </div>
          ) : null}

          {isPending && showRejectBox ? (
            <div className="flex flex-col gap-2.5 bg-chalk border border-fog rounded-thumb p-4">
              <Label htmlFor="verificationRejectionReason">
                Rejection reason (required)
              </Label>
              <textarea
                id="verificationRejectionReason"
                rows={3}
                maxLength={300}
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                placeholder="Explain clearly what proof is missing or invalid..."
                className="w-full rounded-lg border border-fog bg-snow px-3 py-2 text-sm text-midnight placeholder:text-slate focus:outline-none focus:ring-2 focus:ring-volt/60"
              />
              <div className="flex items-center justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setShowRejectBox(false);
                    setRejectionReason("");
                  }}
                  disabled={isSubmitting}
                >
                  Cancel
                </Button>
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  onClick={submitRejection}
                  disabled={isSubmitting}
                >
                  {isSubmitting ? "Rejecting..." : "Confirm Reject"}
                </Button>
              </div>
            </div>
          ) : null}

          {isPending && !showRejectBox ? (
            <div className="flex flex-wrap items-center justify-end gap-3 pt-2 border-t border-fog">
              <Button
                type="button"
                variant="outline"
                onClick={() => setShowRejectBox(true)}
                disabled={isSubmitting}
                className="border-error/40 text-error hover:border-error hover:bg-error-tint"
              >
                <XCircle size={16} strokeWidth={1.75} aria-hidden="true" />
                <span>Reject</span>
              </Button>
              <Button
                type="button"
                onClick={onApprove}
                disabled={isSubmitting}
              >
                <CheckCircle2 size={16} strokeWidth={1.75} aria-hidden="true" />
                <span>{isSubmitting ? "Approving..." : "Approve & Verify"}</span>
              </Button>
            </div>
          ) : null}
        </div>
      </Card>
    </div>
  );
}