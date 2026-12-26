import { Suspense } from "react";
import { fetchBuyerDashboardAction } from "@/actions/analytics";
import {
  fetchBuyerProductUpdatesAction,
  fetchRecentDownloadsAction,
} from "@/actions/buyer";
import { BuyerOverviewView } from "@/components/dashboard/buyer/BuyerOverviewView";
import { BuyerProductUpdatesCard } from "@/components/dashboard/buyer/BuyerProductUpdatesCard";
import { requireRole } from "@/lib/auth/session";

const EMPTY_BUYER_STATS = {
  totalPurchases: 0,
  totalSpent: 0,
  downloadableCount: 0,
  totalReviews: 0,
};

async function BuyerOverviewLoader() {
  const session = await requireRole("BUYER");

  const [dashboardResult, downloadsResult, productUpdates] = await Promise.all([
    fetchBuyerDashboardAction(),
    fetchRecentDownloadsAction(6),
    fetchBuyerProductUpdatesAction(),
  ]);

  const stats = dashboardResult.success
    ? dashboardResult.data.stats
    : EMPTY_BUYER_STATS;
  const recentOrders = dashboardResult.success
    ? dashboardResult.data.recentOrders
    : [];
  const recentDownloads = downloadsResult.success ? downloadsResult.data : [];

  return (
    <div className="flex flex-col gap-6">
      <BuyerOverviewView
        buyerName={session.user.name || "Buyer"}
        stats={stats}
        recentOrders={recentOrders}
        recentDownloads={recentDownloads}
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