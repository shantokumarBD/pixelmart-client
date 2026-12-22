import { Suspense } from "react";
import { fetchSellerSalesAction } from "@/actions/analytics";
import { SellerSalesView } from "@/components/dashboard/seller-sales/SellerSalesView";
import { Card } from "@/components/ui/card";
import { requireRole } from "@/lib/auth/session";

async function SellerSalesLoader() {
  await requireRole("SELLER");

  const result = await fetchSellerSalesAction(1, 50);

  if (!result.success) {
    return (
      <Card className="p-8 text-center items-center gap-2">
        <h2 className="font-heading text-h3 text-midnight">
          Could not load sales
        </h2>
        <p className="text-sm text-slate max-w-md">{result.message}</p>
      </Card>
    );
  }

  return <SellerSalesView sales={result.data} />;
}

export default function SellerSalesPage() {
  return (
    <Suspense
      fallback={
        <div className="flex flex-col gap-5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="h-24 rounded-card bg-snow border border-fog animate-pulse" />
            <div className="h-24 rounded-card bg-snow border border-fog animate-pulse" />
            <div className="h-24 rounded-card bg-snow border border-fog animate-pulse" />
          </div>
          <div className="h-80 rounded-card bg-snow border border-fog animate-pulse" />
        </div>
      }
    >
      <SellerSalesLoader />
    </Suspense>
  );
}