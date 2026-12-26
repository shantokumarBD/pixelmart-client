"use client";

import { useMemo, useState } from "react";
import { Trash2 } from "lucide-react";
import { moderateReviewAction } from "@/actions/reviews";
import {
  DataTable,
  type DataTableColumn,
  type DataTableFilterChip,
} from "@/components/dashboard/DataTable";
import { StarRating } from "@/components/reviews/StarRating";
import { Button } from "@/components/ui/button";
import { useAsyncAction } from "@/hooks/useAsyncAction";
import { formatDate } from "@/lib/format";
import type { AdminReview } from "@/validations/review";
import { ModerateReviewModal } from "./ModerateReviewModal";

type ModerationFilter = "ALL" | "ACTIVE" | "REMOVED";

interface AdminReviewsViewProps {
  initialReviews: AdminReview[];
}

export function AdminReviewsView({ initialReviews }: AdminReviewsViewProps) {
  const { isSubmitting, runAction } = useAsyncAction();

  const [reviews, setReviews] = useState<AdminReview[]>(initialReviews);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<ModerationFilter>("ALL");
  const [ratingFilter, setRatingFilter] = useState("ALL");
  const [selectedReview, setSelectedReview] = useState<AdminReview | null>(
    null
  );

  const counts = useMemo(() => {
    const removed = reviews.filter((item) => item.isRemoved).length;
    return {
      ALL: reviews.length,
      ACTIVE: reviews.length - removed,
      REMOVED: removed,
    };
  }, [reviews]);

  const filterChips: DataTableFilterChip[] = useMemo(
    () => [
      { value: "ALL", label: "All", count: counts.ALL },
      { value: "ACTIVE", label: "Active", count: counts.ACTIVE },
      { value: "REMOVED", label: "Removed", count: counts.REMOVED },
    ],
    [counts]
  );

  const filteredReviews = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return reviews.filter((review) => {
      if (statusFilter === "ACTIVE" && review.isRemoved) return false;
      if (statusFilter === "REMOVED" && !review.isRemoved) return false;
      if (ratingFilter !== "ALL" && review.rating !== Number(ratingFilter)) {
        return false;
      }
      if (!q) return true;
      return (
        review.buyerName.toLowerCase().includes(q) ||
        review.productTitle.toLowerCase().includes(q) ||
        review.comment.toLowerCase().includes(q)
      );
    });
  }, [reviews, statusFilter, ratingFilter, searchQuery]);

  async function handleConfirmRemove(reason: string) {
    if (!selectedReview) return;

    await runAction(() => moderateReviewAction(selectedReview._id, reason), {
      successTitle: "Review removed",
      errorTitle: "Could not remove review",
      tone: "info",
      onSuccess: (updated) => {
        setReviews((prev) =>
          prev.map((item) => (item._id === updated._id ? updated : item))
        );
        setSelectedReview(null);
      },
    });
  }

  const columns: DataTableColumn<AdminReview>[] = [
    {
      key: "reviewer",
      header: "Reviewer",
      cell: (row) => (
        <span className="text-sm font-semibold text-midnight whitespace-nowrap">
          {row.buyerName}
        </span>
      ),
    },
    {
      key: "product",
      header: "Product",
      cell: (row) => (
        <span className="text-sm text-midnight truncate block max-w-[180px]">
          {row.productTitle}
        </span>
      ),
    },
    {
      key: "rating",
      header: "Rating",
      cell: (row) => <StarRating value={row.rating} size={14} />,
    },
    {
      key: "comment",
      header: "Comment",
      cell: (row) => (
        <div className="flex flex-col gap-1 max-w-[280px]">
          <p className="text-sm text-slate line-clamp-2">{row.comment}</p>
          {row.isRemoved && row.moderationReason ? (
            <span className="text-[11px] font-medium text-error truncate">
              Reason: {row.moderationReason}
            </span>
          ) : null}
        </div>
      ),
    },
    {
      key: "status",
      header: "Status",
      cell: (row) =>
        row.isRemoved ? (
          <span className="inline-flex items-center h-6 px-2.5 rounded-full bg-error-tint text-error text-xs font-semibold">
            Removed
          </span>
        ) : (
          <span className="inline-flex items-center h-6 px-2.5 rounded-full bg-success-tint text-midnight text-xs font-semibold">
            Active
          </span>
        ),
    },
    {
      key: "date",
      header: "Date",
      cell: (row) => (
        <span className="text-xs text-slate tabular-nums whitespace-nowrap">
          {formatDate(row.createdAt)}
        </span>
      ),
    },
    {
      key: "action",
      header: "Action",
      align: "right",
      cell: (row) =>
        row.isRemoved ? (
          <span className="text-xs text-slate">—</span>
        ) : (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setSelectedReview(row)}
            className="text-error border-error/40 hover:border-error hover:bg-error-tint"
          >
            <Trash2 size={14} strokeWidth={1.75} aria-hidden="true" />
            <span>Remove</span>
          </Button>
        ),
    },
  ];

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-0.5">
        <h2 className="font-heading text-h2 text-midnight">
          Review Management
        </h2>
        <p className="text-sm text-slate">
          Inspect verified buyer reviews and soft-remove violating feedback with a reason.
        </p>
      </div>

      <DataTable
        rows={filteredReviews}
        columns={columns}
        getRowId={(row) => row._id}
        searchValue={searchQuery}
        onSearchChange={setSearchQuery}
        searchPlaceholder="Search reviewer, product, or comment..."
        filterChips={filterChips}
        activeFilter={statusFilter}
        onFilterChange={(val) => setStatusFilter(val as ModerationFilter)}
        emptyTitle="No reviews found"
        emptyDescription="No reviews match your current filters."
        toolbarActions={
          <select
            aria-label="Filter by rating"
            value={ratingFilter}
            onChange={(e) => setRatingFilter(e.target.value)}
            className="w-full sm:w-auto max-w-full h-10 pl-3 pr-8 rounded-input bg-chalk border border-fog text-xs font-semibold text-midnight focus:outline-none focus:ring-2 focus:ring-iris"
          >
            <option value="ALL">All Ratings</option>
            <option value="5">5 Stars</option>
            <option value="4">4 Stars</option>
            <option value="3">3 Stars</option>
            <option value="2">2 Stars</option>
            <option value="1">1 Star</option>
          </select>
        }
        renderMobileCard={(row) => (
          <article className="bg-chalk/40 border border-fog rounded-thumb p-4 flex flex-col gap-2.5">
            <div className="flex items-start justify-between gap-2">
              <div className="flex flex-col gap-0.5 min-w-0">
                <span className="text-sm font-semibold text-midnight truncate">
                  {row.buyerName}
                </span>
                <span className="text-xs text-slate truncate">
                  {row.productTitle}
                </span>
              </div>
              {row.isRemoved ? (
                <span className="inline-flex items-center h-6 px-2.5 rounded-full bg-error-tint text-error text-xs font-semibold shrink-0">
                  Removed
                </span>
              ) : (
                <span className="inline-flex items-center h-6 px-2.5 rounded-full bg-success-tint text-midnight text-xs font-semibold shrink-0">
                  Active
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <StarRating value={row.rating} size={14} />
              <span className="text-xs text-slate tabular-nums">
                {formatDate(row.createdAt)}
              </span>
            </div>

            <p className="text-sm text-midnight leading-relaxed break-words">
              {row.comment}
            </p>

            {row.isRemoved && row.moderationReason ? (
              <p className="text-xs text-error bg-error-tint/50 rounded-input p-2.5 break-words">
                Reason: {row.moderationReason}
              </p>
            ) : (
              <div className="pt-1 flex justify-end">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setSelectedReview(row)}
                  className="text-error border-error/40 hover:border-error hover:bg-error-tint"
                >
                  <Trash2 size={14} strokeWidth={1.75} aria-hidden="true" />
                  <span>Remove</span>
                </Button>
              </div>
            )}
          </article>
        )}
      />

      {selectedReview ? (
        <ModerateReviewModal
          review={selectedReview}
          isSubmitting={isSubmitting}
          onClose={() => setSelectedReview(null)}
          onConfirmRemove={handleConfirmRemove}
        />
      ) : null}
    </div>
  );
}