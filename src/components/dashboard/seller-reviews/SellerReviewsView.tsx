"use client";

import { useMemo, useState } from "react";
import { MessageSquare, Star } from "lucide-react";
import {
  DataTable,
  type DataTableColumn,
} from "@/components/dashboard/DataTable";
import { StarRating } from "@/components/reviews/StarRating";
import { Card } from "@/components/ui/card";
import { formatDate } from "@/lib/format";
import type { SellerReview } from "@/validations/review";

interface SellerReviewsViewProps {
  reviews: SellerReview[];
}

export function SellerReviewsView({ reviews }: SellerReviewsViewProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedProduct, setSelectedProduct] = useState("ALL");
  const [selectedRating, setSelectedRating] = useState("ALL");

  const products = useMemo(() => {
    const map = new Map<string, string>();
    for (const review of reviews) {
      if (!map.has(review.productId)) {
        map.set(review.productId, review.productTitle);
      }
    }
    return Array.from(map.entries()).map(([id, title]) => ({ id, title }));
  }, [reviews]);

  const filteredReviews = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return reviews.filter((review) => {
      if (selectedProduct !== "ALL" && review.productId !== selectedProduct) {
        return false;
      }
      if (
        selectedRating !== "ALL" &&
        review.rating !== Number(selectedRating)
      ) {
        return false;
      }
      if (!q) return true;
      return (
        review.buyerName.toLowerCase().includes(q) ||
        review.productTitle.toLowerCase().includes(q) ||
        review.comment.toLowerCase().includes(q)
      );
    });
  }, [reviews, searchQuery, selectedProduct, selectedRating]);

  const stats = useMemo(() => {
    const total = reviews.length;
    const avg =
      total > 0
        ? reviews.reduce((sum, item) => sum + item.rating, 0) / total
        : 0;
    const fiveStar = reviews.filter((item) => item.rating === 5).length;

    return { total, avg, fiveStar };
  }, [reviews]);

  const columns: DataTableColumn<SellerReview>[] = [
    {
      key: "reviewer",
      header: "Buyer",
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
        <span className="text-sm text-midnight truncate block max-w-[200px]">
          {row.productTitle}
        </span>
      ),
    },
    {
      key: "rating",
      header: "Rating",
      cell: (row) => <StarRating value={row.rating} size={15} />,
    },
    {
      key: "comment",
      header: "Comment",
      cell: (row) => (
        <p className="text-sm text-slate max-w-[320px] line-clamp-2">
          {row.comment}
        </p>
      ),
    },
    {
      key: "date",
      header: "Date",
      align: "right",
      cell: (row) => (
        <span className="text-xs text-slate tabular-nums whitespace-nowrap">
          {formatDate(row.createdAt)}
        </span>
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-0.5">
        <h2 className="font-heading text-h2 text-midnight">Customer Reviews</h2>
        <p className="text-sm text-slate">
          Read-only feedback from verified buyers across your products.
        </p>
      </div>

      {/* Compact Stats Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="p-4 gap-1">
          <span className="text-xs text-slate">Total reviews</span>
          <div className="flex items-center justify-between">
            <span className="font-heading text-2xl font-bold text-midnight tabular-nums">
              {stats.total}
            </span>
            <span className="w-8 h-8 rounded-input bg-sky text-midnight inline-flex items-center justify-center">
              <MessageSquare size={16} strokeWidth={1.75} aria-hidden="true" />
            </span>
          </div>
        </Card>

        <Card className="p-4 gap-1">
          <span className="text-xs text-slate">Average rating</span>
          <div className="flex items-center justify-between">
            <span className="font-heading text-2xl font-bold text-midnight tabular-nums">
              {stats.avg > 0 ? stats.avg.toFixed(1) : "—"}
            </span>
            <span className="w-8 h-8 rounded-input bg-butter text-midnight inline-flex items-center justify-center">
              <Star
                size={16}
                strokeWidth={1.75}
                className="text-amber fill-amber"
                aria-hidden="true"
              />
            </span>
          </div>
        </Card>

        <Card className="p-4 gap-1">
          <span className="text-xs text-slate">5-star reviews</span>
          <div className="flex items-center justify-between">
            <span className="font-heading text-2xl font-bold text-midnight tabular-nums">
              {stats.fiveStar}
            </span>
            <span className="w-8 h-8 rounded-input bg-mint text-midnight inline-flex items-center justify-center">
              <Star size={16} strokeWidth={1.75} aria-hidden="true" />
            </span>
          </div>
        </Card>
      </div>

      {/* Reviews Table */}
      <DataTable
        rows={filteredReviews}
        columns={columns}
        getRowId={(row) => row._id}
        searchValue={searchQuery}
        onSearchChange={setSearchQuery}
        searchPlaceholder="Search buyer, product, or comment..."
        emptyTitle="No reviews found"
        emptyDescription="Customer reviews will appear here after buyers review your products."
        toolbarActions={
          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto min-w-0">
            <select
              aria-label="Filter by product"
              value={selectedProduct}
              onChange={(e) => setSelectedProduct(e.target.value)}
              className="w-full sm:w-auto max-w-full h-10 pl-3 pr-8 rounded-input bg-chalk border border-fog text-xs font-semibold text-midnight focus:outline-none focus:ring-2 focus:ring-iris"
            >
              <option value="ALL">All Products</option>
              {products.map((product) => (
                <option key={product.id} value={product.id}>
                  {product.title}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by rating"
              value={selectedRating}
              onChange={(e) => setSelectedRating(e.target.value)}
              className="w-full sm:w-auto max-w-full h-10 pl-3 pr-8 rounded-input bg-chalk border border-fog text-xs font-semibold text-midnight focus:outline-none focus:ring-2 focus:ring-iris"
            >
              <option value="ALL">All Ratings</option>
              <option value="5">5 Stars</option>
              <option value="4">4 Stars</option>
              <option value="3">3 Stars</option>
              <option value="2">2 Stars</option>
              <option value="1">1 Star</option>
            </select>
          </div>
        }
        renderMobileCard={(row) => (
          <article className="bg-chalk/40 border border-fog rounded-thumb p-4 flex flex-col gap-2">
            <div className="flex items-start justify-between gap-2">
              <div className="flex flex-col gap-0.5 min-w-0">
                <span className="text-sm font-semibold text-midnight truncate">
                  {row.buyerName}
                </span>
                <span className="text-xs text-slate truncate">
                  {row.productTitle}
                </span>
              </div>
              <span className="text-xs text-slate tabular-nums shrink-0">
                {formatDate(row.createdAt)}
              </span>
            </div>
            <StarRating value={row.rating} size={15} />
            <p className="text-sm text-midnight leading-relaxed break-words">
              {row.comment}
            </p>
          </article>
        )}
      />
    </div>
  );
}