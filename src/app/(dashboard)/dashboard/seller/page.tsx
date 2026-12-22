import { Suspense } from "react";
import { fetchSellerDashboardAction } from "@/actions/analytics";
import { SellerOverviewView } from "@/components/dashboard/seller-overview/SellerOverviewView";
import { Card } from "@/components/ui/card";
import { requireRole } from "@/lib/auth/session";

async function SellerOverviewLoader() {
  await requireRole("SELLER");

  const result = await fetchSellerDashboardAction();

  if (!result.success) {
    return (
      <Card className="p-8 text-center items-center gap-2">
        <h2 className="font-heading text-h3 text-midnight">
          Could not load Creator Studio
        </h2>
        <p className="text-sm text-slate max-w-md">{result.message}</p>
      </Card>
    );
  }

  return <SellerOverviewView data={result.data} />;
}

export default function SellerDashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="flex flex-col gap-6">
          <div className="h-16 rounded-card bg-snow border border-fog animate-pulse" />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-4 h-56 rounded-card bg-snow border border-fog animate-pulse" />
            <div className="lg:col-span-8 h-56 rounded-card bg-snow border border-fog animate-pulse" />
          </div>
          <div className="h-64 rounded-card bg-snow border border-fog animate-pulse" />
        </div>
      }
    >
      <SellerOverviewLoader />
    </Suspense>
  );
}