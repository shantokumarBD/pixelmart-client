"use client";

import { useState } from "react";
import { CheckCircle2, ExternalLink, X, XCircle } from "lucide-react";
import type { SellerApplicantItem } from "@/actions/adminSellers";
import { getUserInitials } from "@/components/dashboard/ManageUserModal";
import { StatusBadge } from "@/components/dashboard/StatusBadge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { useEscapeKey } from "@/hooks/useEscapeKey";
import { formatDate } from "@/lib/format";

interface SellerApplicationReviewDrawerProps {
  applicant: SellerApplicantItem;
  isSubmitting: boolean;
  onClose: () => void;
  onApprove: () => Promise<boolean>;
  onReject: (reason: string) => Promise<boolean>;
}

function isSafeHttpUrl(url?: string | null): url is string {
  if (!url) return false;
  return url.startsWith("https://") || url.startsWith("http://");
}

export function SellerApplicationReviewDrawer({
  applicant,
  isSubmitting,
  onClose,
  onApprove,
  onReject,
}: SellerApplicationReviewDrawerProps) {
  const [showRejectBox, setShowRejectBox] = useState(false);
  const [rejectionReason, setRejectionReason] = useState("");

  useEscapeKey(true, onClose);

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
        aria-labelledby="seller-review-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg max-h-[90dvh] p-0 gap-0 shadow-[0_24px_48px_-12px_rgba(11,18,32,0.28)] flex flex-col overflow-hidden"
      >
        {/* Header */}
        <div className="p-4 sm:p-6 border-b border-fog flex items-start justify-between gap-3 shrink-0">
          <div className="flex items-start gap-3.5 min-w-0">
            <span className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-lilac border border-fog text-midnight text-sm font-semibold inline-flex items-center justify-center shrink-0">
              {getUserInitials(applicant.name)}
            </span>
            <div className="flex flex-col gap-1 min-w-0">
              <StatusBadge status={applicant.sellerApplication.status} />
              <h2
                id="seller-review-modal-title"
                className="font-heading text-h3 text-midnight leading-snug"
              >
                {applicant.name}
              </h2>
              <span className="text-sm text-slate truncate">
                {applicant.email}
              </span>
            </div>
          </div>

          <Button
            type="button"
            variant="outline"
            size="icon-sm"
            aria-label="Close review modal"
            onClick={onClose}
            className="bg-chalk hover:bg-fog shrink-0"
          >
            <X size={18} strokeWidth={1.75} aria-hidden="true" />
          </Button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 flex flex-col gap-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="bg-chalk border border-fog rounded-input p-3.5 flex flex-col gap-1 min-w-0">
              <span className="text-xs text-slate">Store Name</span>
              <span className="text-sm font-semibold text-midnight break-words">
                {applicant.sellerApplication.storeName ?? "—"}
              </span>
            </div>
            <div className="bg-chalk border border-fog rounded-input p-3.5 flex flex-col gap-1 min-w-0">
              <span className="text-xs text-slate">Submitted Date</span>
              <span className="text-sm font-semibold text-midnight tabular-nums">
                {applicant.sellerApplication.submittedAt
                  ? formatDate(applicant.sellerApplication.submittedAt)
                  : formatDate(applicant.createdAt)}
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <span className="font-heading text-eyebrow uppercase text-slate">
              Store Description
            </span>
            <p className="text-sm text-midnight leading-relaxed bg-chalk border border-fog rounded-input p-3.5">
              {applicant.sellerApplication.storeDescription ??
                "No description provided."}
            </p>
          </div>

          {isSafeHttpUrl(applicant.sellerApplication.portfolioUrl) ? (
            <div className="flex flex-col gap-1.5">
              <span className="font-heading text-eyebrow uppercase text-slate">
                Portfolio Link
              </span>
              <a
                href={applicant.sellerApplication.portfolioUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="h-11 px-3.5 rounded-input bg-chalk border border-fog hover:border-iris text-sm font-semibold text-iris flex items-center justify-between gap-2 transition-colors duration-micro"
              >
                <span className="truncate">
                  {applicant.sellerApplication.portfolioUrl}
                </span>
                <ExternalLink
                  size={16}
                  strokeWidth={1.75}
                  className="shrink-0"
                  aria-hidden="true"
                />
              </a>
            </div>
          ) : null}

          {applicant.sellerApplication.status === "REJECTED" &&
          applicant.sellerApplication.rejectionReason ? (
            <div className="bg-error-tint/50 border border-error/30 rounded-input p-3.5 flex flex-col gap-1">
              <span className="text-xs font-semibold text-error">
                Rejection Reason
              </span>
              <p className="text-sm text-midnight">
                {applicant.sellerApplication.rejectionReason}
              </p>
            </div>
          ) : null}

          {applicant.sellerApplication.status === "PENDING" && showRejectBox ? (
            <div className="bg-error-tint/40 border border-error/30 rounded-card p-4 flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <Label
                  htmlFor="reject-reason-input"
                  className="text-xs font-semibold"
                >
                  Rejection Reason (required)
                </Label>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowRejectBox(false)}
                  className="h-8 px-2.5 text-xs text-slate"
                >
                  Cancel
                </Button>
              </div>
              <textarea
                id="reject-reason-input"
                rows={3}
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                placeholder="Explain why this application is rejected (min 5 chars)..."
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

        {/* Footer Actions for Pending Applications */}
        {applicant.sellerApplication.status === "PENDING" ? (
          <div className="p-4 sm:p-6 border-t border-fog bg-chalk/60 flex flex-wrap items-center gap-3 shrink-0">
            <Button
              type="button"
              disabled={isSubmitting}
              onClick={onApprove}
              className="flex-1 min-w-[120px]"
            >
              <CheckCircle2 size={18} strokeWidth={1.75} aria-hidden="true" />
              <span>{isSubmitting ? "Processing..." : "Approve"}</span>
            </Button>
            <Button
              type="button"
              variant="outline"
              disabled={isSubmitting}
              onClick={() => setShowRejectBox(true)}
              className="flex-1 min-w-[120px] border-error text-error hover:border-error hover:bg-error-tint"
            >
              <XCircle size={18} strokeWidth={1.75} aria-hidden="true" />
              <span>Reject</span>
            </Button>
          </div>
        ) : null}
      </Card>
    </div>
  );
}