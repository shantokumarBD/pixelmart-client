import { Suspense } from "react";
import { fetchSellerDashboardAction } from "@/actions/analytics";
import { SellerEarningsView } from "@/components/dashboard/seller-earnings/SellerEarningsView";
import { Card } from "@/components/ui/card";
import { requireRole } from "@/lib/auth/session";

async function SellerEarningsLoader() {
  await requireRole("SELLER");

  const result = await fetchSellerDashboardAction();

  if (!result.success) {
    return (
      <Card className="p-8 text-center items-center gap-2">
        <h2 className="font-heading text-h3 text-midnight">
          Could not load earnings
        </h2>
        <p className="text-sm text-slate max-w-md">{result.message}</p>
      </Card>
    );
  }

  return <SellerEarningsView data={result.data} />;
}

export default function SellerEarningsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex flex-col gap-6">
          <div className="h-14 rounded-card bg-snow border border-fog animate-pulse" />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            <div className="h-36 rounded-card bg-snow border border-fog animate-pulse" />
            <div className="h-36 rounded-card bg-snow border border-fog animate-pulse" />
            <div className="h-36 rounded-card bg-snow border border-fog animate-pulse" />
          </div>
        </div>
      }
    >
      <SellerEarningsLoader />
    </Suspense>
  );
}