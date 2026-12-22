"use client";

import { useEffect, useState } from "react";
import { Loader2, MessageSquare, Pencil, Trash2 } from "lucide-react";
import { checkProductOwnedAction } from "@/actions/buyer";
import {
  createReviewAction,
  deleteReviewAction,
  fetchProductReviewsAction,
  updateReviewAction,
} from "@/actions/reviews";
import { ReviewFormModal } from "@/components/reviews/ReviewFormModal";
import { StarRating } from "@/components/reviews/StarRating";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useAsyncAction } from "@/hooks/useAsyncAction";
import { authClient } from "@/lib/auth/auth-client";
import { formatDate } from "@/lib/format";
import type { PublicReview } from "@/validations/review";

interface SessionUser {
  id?: string;
  role?: string | null;
}

interface ProductReviewsSectionProps {
  productId: string;
  productTitle: string;
  sellerId: string;
  averageRating: number;
  reviewCount: number;
}

export function ProductReviewsSection({
  productId,
  productTitle,
  sellerId,
  averageRating,
  reviewCount,
}: ProductReviewsSectionProps) {
  const { isSubmitting, runAction } = useAsyncAction();
  const { data: session } = authClient.useSession();
  const user = session?.user as SessionUser | undefined;

  const [reviews, setReviews] = useState<PublicReview[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [ownership, setOwnership] = useState<{
    key: string;
    orderId: string | null;
  } | null>(null);
  const [showWriteModal, setShowWriteModal] = useState(false);
  const [editingReview, setEditingReview] = useState<PublicReview | null>(null);

  const isBuyer = user?.role === "BUYER" && user?.id !== sellerId;
  const ownershipKey = isBuyer && user?.id ? `${user.id}:${productId}` : null;
  const ownedOrderId =
    ownershipKey && ownership?.key === ownershipKey ? ownership.orderId : null;

  useEffect(() => {
    let active = true;

    async function load() {
      const result = await fetchProductReviewsAction(productId, 1, 20);
      if (active && result.success) {
        setReviews(result.data);
      }
      if (active) setIsLoading(false);
    }

    load();
    return () => {
      active = false;
    };
  }, [productId]);

  useEffect(() => {
    if (!ownershipKey) return;
    let active = true;

    checkProductOwnedAction(productId).then((orderId) => {
      if (active) {
        setOwnership({ key: ownershipKey, orderId });
      }
    });

    return () => {
      active = false;
    };
  }, [ownershipKey, productId]);

  const myReview = user?.id
    ? reviews.find((item) => item.buyerId === user.id) ?? null
    : null;

  const canWriteReview = Boolean(isBuyer && ownedOrderId && !myReview);

  async function refreshReviews() {
    const result = await fetchProductReviewsAction(productId, 1, 20);
    if (result.success) {
      setReviews(result.data);
    }
  }

  async function handleCreate(values: { rating: number; comment: string }) {
    await runAction(() => createReviewAction({ productId, ...values }), {
      successTitle: "Review published",
      errorTitle: "Could not submit review",
      onSuccess: async () => {
        setShowWriteModal(false);
        await refreshReviews();
      },
    });
  }

  async function handleUpdate(values: { rating: number; comment: string }) {
    if (!editingReview) return;

    await runAction(() => updateReviewAction(editingReview._id, values), {
      successTitle: "Review updated",
      errorTitle: "Could not update review",
      onSuccess: async () => {
        setEditingReview(null);
        await refreshReviews();
      },
    });
  }

  async function handleDelete(reviewId: string) {
    await runAction(() => deleteReviewAction(reviewId), {
      successTitle: "Review deleted",
      errorTitle: "Could not delete review",
      tone: "info",
      onSuccess: () => {
        setReviews((prev) => prev.filter((item) => item._id !== reviewId));
      },
    });
  }

  const displayCount = isLoading ? reviewCount : reviews.length;
  const displayAvg =
    !isLoading && reviews.length > 0
      ? reviews.reduce((sum, item) => sum + item.rating, 0) / reviews.length
      : averageRating;

  return (
    <div id="reviews-section" className="flex flex-col gap-5">
      {/* Header Summary */}
      <Card className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-card bg-butter border border-fog flex flex-col items-center justify-center shrink-0">
            <span className="font-heading text-lg font-bold text-midnight tabular-nums leading-none">
              {displayAvg > 0 ? displayAvg.toFixed(1) : "—"}
            </span>
          </div>
          <div className="flex flex-col gap-1">
            <StarRating value={Math.round(displayAvg)} size={17} />
            <span className="text-xs text-slate tabular-nums">
              {displayCount} verified buyer review{displayCount === 1 ? "" : "s"}
            </span>
          </div>
        </div>

        {canWriteReview ? (
          <Button
            type="button"
            size="sm"
            onClick={() => setShowWriteModal(true)}
          >
            Write a Review
          </Button>
        ) : null}
      </Card>

      {/* Reviews List */}
      {isLoading ? (
        <div className="py-10 flex items-center justify-center gap-2 text-sm text-slate">
          <Loader2
            size={18}
            strokeWidth={1.75}
            className="animate-spin"
            aria-hidden="true"
          />
          <span>Loading reviews...</span>
        </div>
      ) : reviews.length === 0 ? (
        <Card className="p-8 items-center text-center gap-2.5">
          <span className="w-12 h-12 rounded-full bg-lilac text-iris inline-flex items-center justify-center">
            <MessageSquare size={22} strokeWidth={1.75} aria-hidden="true" />
          </span>
          <h3 className="font-heading text-h4 text-midnight">No reviews yet</h3>
          <p className="text-sm text-slate max-w-md">
            Verified buyers who purchase this product can share a review here.
          </p>
        </Card>
      ) : (
        <div className="flex flex-col gap-3.5">
          {reviews.map((review) => {
            const isOwner = user?.id === review.buyerId;

            return (
              <Card key={review._id} className="p-5 gap-3">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="flex flex-col gap-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-semibold text-midnight">
                        {review.buyerName}
                      </span>
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-mint text-midnight text-[11px] font-semibold">
                        Verified purchase
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <StarRating value={review.rating} size={15} />
                      <span className="text-xs text-slate tabular-nums">
                        {formatDate(review.createdAt)}
                      </span>
                    </div>
                  </div>

                  {isOwner ? (
                    <div className="flex items-center gap-1.5">
                      <Button
                        type="button"
                        variant="outline"
                        size="icon-sm"
                        aria-label="Edit your review"
                        disabled={isSubmitting}
                        onClick={() => setEditingReview(review)}
                      >
                        <Pencil
                          size={14}
                          strokeWidth={1.75}
                          aria-hidden="true"
                        />
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="icon-sm"
                        aria-label="Delete your review"
                        disabled={isSubmitting}
                        onClick={() => handleDelete(review._id)}
                        className="text-error hover:bg-error-tint hover:border-error"
                      >
                        <Trash2
                          size={14}
                          strokeWidth={1.75}
                          aria-hidden="true"
                        />
                      </Button>
                    </div>
                  ) : null}
                </div>

                <p className="text-sm text-midnight leading-relaxed">
                  {review.comment}
                </p>
              </Card>
            );
          })}
        </div>
      )}

      {showWriteModal ? (
        <ReviewFormModal
          title="Write a Review"
          productTitle={productTitle}
          submitLabel="Publish Review"
          isSubmitting={isSubmitting}
          onClose={() => setShowWriteModal(false)}
          onSubmit={handleCreate}
        />
      ) : null}

      {editingReview ? (
        <ReviewFormModal
          title="Edit Review"
          productTitle={productTitle}
          initialRating={editingReview.rating}
          initialComment={editingReview.comment}
          submitLabel="Save Changes"
          isSubmitting={isSubmitting}
          onClose={() => setEditingReview(null)}
          onSubmit={handleUpdate}
        />
      ) : null}
    </div>
  );
}