import { Suspense } from "react";
import {
  fetchBuyerProductUpdatesAction,
  fetchMyOrdersAction,
  fetchRecentDownloadsAction,
} from "@/actions/buyer";
import { fetchMyReviewsAction } from "@/actions/reviews";
import { BuyerOverviewView } from "@/components/dashboard/buyer/BuyerOverviewView";
import { BuyerProductUpdatesCard } from "@/components/dashboard/buyer/BuyerProductUpdatesCard";
import { requireRole } from "@/lib/auth/session";

async function BuyerOverviewLoader() {
  const session = await requireRole("BUYER");

  const [ordersResult, downloadsResult, productUpdates, reviewsResult] =
    await Promise.all([
      fetchMyOrdersAction({ page: 1, limit: 50 }),
      fetchRecentDownloadsAction(6),
      fetchBuyerProductUpdatesAction(),
      fetchMyReviewsAction(1, 1),
    ]);

  const orders = ordersResult.success ? ordersResult.data : [];
  const recentDownloads = downloadsResult.success ? downloadsResult.data : [];
  const totalReviews = reviewsResult.success ? reviewsResult.meta.total : 0;

  return (
    <div className="flex flex-col gap-6">
      <BuyerOverviewView
        buyerName={session.user.name || "Buyer"}
        orders={orders}
        recentDownloads={recentDownloads}
        totalReviews={totalReviews}
      />
      <BuyerProductUpdatesCard updates={productUpdates} />
    </div>
  );
}

export default function BuyerDashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="flex flex-col gap-6">
          <div className="h-16 rounded-card bg-snow border border-fog animate-pulse" />
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
            <div className="h-32 rounded-card bg-snow border border-fog animate-pulse" />
            <div className="h-32 rounded-card bg-snow border border-fog animate-pulse" />
            <div className="h-32 rounded-card bg-snow border border-fog animate-pulse" />
            <div className="h-32 rounded-card bg-snow border border-fog animate-pulse" />
          </div>
          <div className="h-72 rounded-card bg-snow border border-fog animate-pulse" />
        </div>
      }
    >
      <BuyerOverviewLoader />
    </Suspense>
  );
}