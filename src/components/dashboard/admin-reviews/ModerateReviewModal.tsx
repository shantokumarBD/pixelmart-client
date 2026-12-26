"use client";

import { useState } from "react";
import { AlertTriangle, Loader2, X } from "lucide-react";
import { StarRating } from "@/components/reviews/StarRating";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { useEscapeKey } from "@/hooks/useEscapeKey";
import { formatDate } from "@/lib/format";
import type { AdminReview } from "@/validations/review";

interface ModerateReviewModalProps {
  review: AdminReview;
  isSubmitting: boolean;
  onClose: () => void;
  onConfirmRemove: (reason: string) => Promise<void>;
}

export function ModerateReviewModal({
  review,
  isSubmitting,
  onClose,
  onConfirmRemove,
}: ModerateReviewModalProps) {
  const [reason, setReason] = useState("");
  const [errorText, setErrorText] = useState("");

  useEscapeKey(true, onClose);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const trimmed = reason.trim();

    if (trimmed.length < 5) {
      setErrorText("Moderation reason must be at least 5 characters.");
      return;
    }

    setErrorText("");
    await onConfirmRemove(trimmed);
  }

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-midnight/50 flex items-center justify-center p-4"
    >
      <Card
        role="dialog"
        aria-modal="true"
        aria-labelledby="moderate-review-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md max-h-[90dvh] p-0 gap-0 shadow-[0_24px_48px_-12px_rgba(11,18,32,0.28)] flex flex-col overflow-hidden"
      >
        <div className="p-4 sm:p-5 border-b border-fog flex items-start justify-between gap-3 shrink-0">
          <div className="flex flex-col gap-0.5 min-w-0">
            <h2
              id="moderate-review-modal-title"
              className="font-heading text-h3 text-midnight"
            >
              Remove Review
            </h2>
            <span className="text-xs text-slate truncate">
              {review.productTitle}
            </span>
          </div>

          <Button
            type="button"
            variant="outline"
            size="icon-sm"
            aria-label="Close moderation dialog"
            onClick={onClose}
            className="bg-chalk hover:bg-fog shrink-0"
          >
            <X size={18} strokeWidth={1.75} aria-hidden="true" />
          </Button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex-1 overflow-y-auto p-4 sm:p-5 flex flex-col gap-4"
        >
          <div className="rounded-input bg-chalk border border-fog p-3.5 flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-midnight">
                {review.buyerName}
              </span>
              <span className="text-[11px] text-slate tabular-nums">
                {formatDate(review.createdAt)}
              </span>
            </div>
            <StarRating value={review.rating} size={14} />
            <p className="text-sm text-midnight leading-relaxed break-words">
              {review.comment}
            </p>
          </div>

          <div className="rounded-input bg-warning-tint/60 border border-warning/40 p-3 flex items-start gap-2 text-xs text-midnight">
            <AlertTriangle
              size={16}
              strokeWidth={1.75}
              className="text-warning shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <span>
              Soft-removing this review hides it from the public site and immediately recalculates the product rating.
            </span>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="moderation-reason">
              Moderation Reason (required)
            </Label>
            <textarea
              id="moderation-reason"
              rows={3}
              maxLength={300}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Explain why this review violates guidelines..."
              className="w-full rounded-input bg-snow border border-fog p-3 text-sm text-midnight placeholder:text-slate focus:outline-none focus:border-error focus:ring-2 focus:ring-error/30"
            />
          </div>

          {errorText ? (
            <p className="text-xs font-medium text-error">{errorText}</p>
          ) : null}

          <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-fog">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isSubmitting}
              onClick={onClose}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="destructive"
              size="sm"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <Loader2
                    size={15}
                    strokeWidth={1.75}
                    className="animate-spin"
                    aria-hidden="true"
                  />
                  <span>Removing...</span>
                </>
              ) : (
                <span>Confirm Removal</span>
              )}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}