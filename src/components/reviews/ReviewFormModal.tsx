"use client";

import { useState } from "react";
import { Loader2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { useEscapeKey } from "@/hooks/useEscapeKey";
import { StarRating } from "./StarRating";

interface ReviewFormModalProps {
  title: string;
  productTitle: string;
  initialRating?: number;
  initialComment?: string;
  submitLabel?: string;
  isSubmitting: boolean;
  onClose: () => void;
  onSubmit: (values: { rating: number; comment: string }) => Promise<void>;
}

export function ReviewFormModal({
  title,
  productTitle,
  initialRating = 5,
  initialComment = "",
  submitLabel = "Submit Review",
  isSubmitting,
  onClose,
  onSubmit,
}: ReviewFormModalProps) {
  const [rating, setRating] = useState(initialRating);
  const [comment, setComment] = useState(initialComment);
  const [errorText, setErrorText] = useState("");

  useEscapeKey(true, onClose);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const trimmed = comment.trim();

    if (rating < 1 || rating > 5) {
      setErrorText("Please select a star rating (1 to 5).");
      return;
    }

    if (trimmed.length < 10) {
      setErrorText("Comment must be at least 10 characters.");
      return;
    }

    setErrorText("");
    await onSubmit({ rating, comment: trimmed });
  }

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-midnight/50 flex items-center justify-center p-4"
    >
      <Card
        role="dialog"
        aria-modal="true"
        aria-labelledby="review-form-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md max-h-[90dvh] p-0 gap-0 shadow-[0_24px_48px_-12px_rgba(11,18,32,0.28)] flex flex-col overflow-hidden"
      >
        <div className="p-4 sm:p-5 border-b border-fog flex items-start justify-between gap-3 shrink-0">
          <div className="flex flex-col gap-0.5 min-w-0">
            <h2
              id="review-form-modal-title"
              className="font-heading text-h3 text-midnight"
            >
              {title}
            </h2>
            <span className="text-xs text-slate truncate">{productTitle}</span>
          </div>

          <Button
            type="button"
            variant="outline"
            size="icon-sm"
            aria-label="Close review dialog"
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
          <div className="flex flex-col gap-2">
            <Label>Your Rating</Label>
            <div className="flex flex-wrap items-center gap-3 p-3 rounded-input bg-chalk border border-fog">
              <StarRating value={rating} onChange={setRating} size={24} />
              <span className="text-sm font-semibold text-midnight tabular-nums">
                {rating} / 5
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <Label htmlFor="review-comment">Your Review</Label>
              <span className="text-[11px] text-slate tabular-nums">
                {comment.trim().length} / 600
              </span>
            </div>
            <textarea
              id="review-comment"
              rows={4}
              maxLength={600}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Share what you liked about this digital asset..."
              className="w-full rounded-input bg-snow border border-fog p-3 text-sm text-midnight placeholder:text-slate focus:outline-none focus:border-iris focus:ring-2 focus:ring-iris/30"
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
            <Button type="submit" size="sm" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Loader2
                    size={15}
                    strokeWidth={1.75}
                    className="animate-spin"
                    aria-hidden="true"
                  />
                  <span>Saving...</span>
                </>
              ) : (
                <span>{submitLabel}</span>
              )}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}