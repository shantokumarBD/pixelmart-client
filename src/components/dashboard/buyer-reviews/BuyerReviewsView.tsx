"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import {
  AlertTriangle,
  MessageSquarePlus,
  Pencil,
  Star,
  Trash2,
} from "lucide-react";
import {
  createReviewAction,
  deleteReviewAction,
  updateReviewAction,
} from "@/actions/reviews";
import { ReviewFormModal } from "@/components/reviews/ReviewFormModal";
import { StarRating } from "@/components/reviews/StarRating";
import { useToast } from "@/components/shared/ToastProvider";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { DigitalFileType } from "@/constants/domain";
import { formatDate } from "@/lib/format";
import type { MyOrder } from "@/validations/order";
import type { MyReview } from "@/validations/review";

interface PurchaseToReview {
  productId: string;
  title: string;
  thumbnailUrl: string;
  fileType: DigitalFileType;
  paidAt: string | null;
}

type ActiveModalState =
  | { mode: "create"; item: PurchaseToReview }
  | { mode: "edit"; review: MyReview }
  | null;

export function BuyerReviewsView({
  reviews,
  paidOrders,
}: {
  reviews: MyReview[];
  paidOrders: MyOrder[];
}) {
  const router = useRouter();
  const { showToast } = useToast();

  const [modalState, setModalState] = useState<ActiveModalState>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const unreviewedPurchases = useMemo(() => {
    const reviewedIds = new Set(reviews.map((r) => r.productId));
    const uniqueMap = new Map<string, PurchaseToReview>();

    for (const order of paidOrders) {
      if (order.paymentStatus !== "PAID") continue;
      for (const item of order.items) {
        if (reviewedIds.has(item.productId) || uniqueMap.has(item.productId)) {
          continue;
        }
        uniqueMap.set(item.productId, {
          productId: item.productId,
          title: item.titleSnapshot,
          thumbnailUrl: item.thumbnailSnapshot,
          fileType: item.fileTypeSnapshot,
          paidAt: order.paidAt,
        });
      }
    }

    return Array.from(uniqueMap.values());
  }, [paidOrders, reviews]);

  async function handleModalSubmit(values: {
    rating: number;
    comment: string;
  }) {
    if (!modalState || isSubmitting) return;
    setIsSubmitting(true);

    try {
      const result =
        modalState.mode === "create"
          ? await createReviewAction({
              productId: modalState.item.productId,
              rating: values.rating,
              comment: values.comment,
            })
          : await updateReviewAction(modalState.review._id, values);

      if (!result.success) {
        showToast({
          title: "Review action failed",
          description: result.message,
          tone: "error",
        });
        return;
      }

      showToast({
        title:
          modalState.mode === "create" ? "Review published" : "Review updated",
        description: result.message,
        tone: "success",
      });
      setModalState(null);
      router.refresh();
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleDeleteReview(reviewId: string) {
    if (isSubmitting) return;
    setIsSubmitting(true);

    try {
      const result = await deleteReviewAction(reviewId);
      if (!result.success) {
        showToast({
          title: "Could not delete review",
          description: result.message,
          tone: "error",
        });
        return;
      }

      showToast({
        title: "Review deleted",
        description: result.message,
        tone: "success",
      });
      setConfirmDeleteId(null);
      router.refresh();
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h1 className="font-heading text-h2 text-midnight">My Reviews</h1>
          <p className="text-sm text-slate">
            Manage verified feedback for digital assets you have purchased.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-midnight">
          <span className="rounded-full border border-fog bg-snow px-3 py-1.5">
            Published: {reviews.length}
          </span>
          <span className="rounded-full bg-volt px-3 py-1.5">
            Ready to review: {unreviewedPurchases.length}
          </span>
        </div>
      </div>

      {unreviewedPurchases.length > 0 ? (
        <section className="flex flex-col gap-3">
          <h2 className="font-heading text-h4 text-midnight">
            Purchased products ready to review
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {unreviewedPurchases.map((item) => (
              <Card
                key={item.productId}
                className="p-4 flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="relative size-12 shrink-0 overflow-hidden rounded-xl border border-fog bg-chalk">
                    <Image
                      src={item.thumbnailUrl}
                      alt={item.title}
                      fill
                      sizes="48px"
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-midnight truncate">
                      {item.title}
                    </p>
                    <p className="text-xs text-slate">
                      {item.fileType}
                      {item.paidAt
                        ? ` · Purchased ${formatDate(item.paidAt)}`
                        : ""}
                    </p>
                  </div>
                </div>

                <Button
                  type="button"
                  size="sm"
                  className="w-full sm:w-auto shrink-0"
                  onClick={() => setModalState({ mode: "create", item })}
                >
                  <MessageSquarePlus className="size-3.5" />
                  Write Review
                </Button>
              </Card>
            ))}
          </div>
        </section>
      ) : null}

      <section className="flex flex-col gap-3">
        <h2 className="font-heading text-h4 text-midnight">
          Your submitted reviews
        </h2>

        {reviews.length === 0 ? (
          <Card className="p-8 items-center text-center gap-2">
            <Star
              size={26}
              strokeWidth={1.75}
              className="text-slate"
              aria-hidden="true"
            />
            <p className="text-sm font-semibold text-midnight">
              You have not submitted any reviews yet
            </p>
            <p className="text-xs text-slate max-w-md">
              Once you purchase a digital asset, you can rate it here or from
              its Product Details page.
            </p>
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {reviews.map((review) => (
              <Card key={review._id} className="p-4 sm:p-5 flex flex-col gap-3">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex flex-col gap-1 min-w-0">
                    <h3 className="font-heading text-base font-bold text-midnight truncate">
                      {review.productTitle}
                    </h3>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate">
                      <StarRating value={review.rating} size={14} />
                      <span>· {formatDate(review.createdAt)}</span>
                    </div>
                  </div>

                  {review.isRemoved ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-error-tint px-3 py-1 text-xs font-semibold text-error">
                      <AlertTriangle className="size-3.5" />
                      Removed by Admin
                    </span>
                  ) : (
                    <div className="flex flex-wrap items-center gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() =>
                          setModalState({ mode: "edit", review })
                        }
                      >
                        <Pencil className="size-3.5" />
                        Edit
                      </Button>

                      {confirmDeleteId === review._id ? (
                        <div className="flex items-center gap-1.5">
                          <Button
                            type="button"
                            variant="destructive"
                            size="sm"
                            disabled={isSubmitting}
                            onClick={() => void handleDeleteReview(review._id)}
                          >
                            Confirm
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            disabled={isSubmitting}
                            onClick={() => setConfirmDeleteId(null)}
                          >
                            Cancel
                          </Button>
                        </div>
                      ) : (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => setConfirmDeleteId(review._id)}
                        >
                          <Trash2 className="size-3.5" />
                          Delete
                        </Button>
                      )}
                    </div>
                  )}
                </div>

                <p className="text-sm text-midnight leading-relaxed break-words">
                  {review.comment}
                </p>

                {review.isRemoved && review.moderationReason ? (
                  <p className="rounded-xl border border-error/25 bg-error-tint px-3 py-2 text-xs text-error">
                    Moderation reason: {review.moderationReason}
                  </p>
                ) : null}
              </Card>
            ))}
          </div>
        )}
      </section>

      {modalState ? (
        <ReviewFormModal
          title={
            modalState.mode === "create"
              ? "Write Product Review"
              : "Edit Your Review"
          }
          productTitle={
            modalState.mode === "create"
              ? modalState.item.title
              : modalState.review.productTitle
          }
          initialRating={
            modalState.mode === "edit" ? modalState.review.rating : 5
          }
          initialComment={
            modalState.mode === "edit" ? modalState.review.comment : ""
          }
          submitLabel={
            modalState.mode === "create" ? "Publish Review" : "Save Changes"
          }
          isSubmitting={isSubmitting}
          onClose={() => setModalState(null)}
          onSubmit={handleModalSubmit}
        />
      ) : null}
    </div>
  );
}