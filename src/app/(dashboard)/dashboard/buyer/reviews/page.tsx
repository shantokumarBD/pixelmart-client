import { Suspense } from "react";
import { fetchMyOrdersAction } from "@/actions/buyer";
import { fetchMyReviewsAction } from "@/actions/reviews";
import { BuyerReviewsView } from "@/components/dashboard/buyer-reviews/BuyerReviewsView";
import { Card } from "@/components/ui/card";
import { requireRole } from "@/lib/auth/session";

async function BuyerReviewsLoader() {
  await requireRole("BUYER");

  const [reviewsResult, ordersResult] = await Promise.all([
    fetchMyReviewsAction(1, 50),
    fetchMyOrdersAction({ page: 1, limit: 50, status: "PAID" }),
  ]);

  if (!reviewsResult.success) {
    return (
      <Card className="p-8 text-center items-center gap-2">
        <h2 className="font-heading text-h3 text-midnight">
          Could not load reviews
        </h2>
        <p className="text-sm text-slate max-w-md">{reviewsResult.message}</p>
      </Card>
    );
  }

  const paidOrders = ordersResult.success ? ordersResult.data : [];

  return (
    <BuyerReviewsView reviews={reviewsResult.data} paidOrders={paidOrders} />
  );
}

export default function BuyerReviewsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex flex-col gap-5">
          <div className="h-16 rounded-card bg-snow border border-fog animate-pulse" />
          <div className="h-32 rounded-card bg-snow border border-fog animate-pulse" />
          <div className="h-32 rounded-card bg-snow border border-fog animate-pulse" />
        </div>
      }
    >
      <BuyerReviewsLoader />
    </Suspense>
  );
}