import { Suspense } from "react";
import {
  fetchBuyerProductUpdatesAction,
  fetchMyOrdersAction,
} from "@/actions/buyer";
import { BuyerProductUpdatesCard } from "@/components/dashboard/buyer/BuyerProductUpdatesCard";
import { BuyerPurchasesView } from "@/components/dashboard/buyer-purchases/BuyerPurchasesView";
import { Card } from "@/components/ui/card";
import { requireRole } from "@/lib/auth/session";

interface BuyerPurchasesPageProps {
  searchParams: Promise<{
    page?: string;
    order?: string;
  }>;
}

async function BuyerPurchasesLoader({
  searchParams,
}: BuyerPurchasesPageProps) {
  await requireRole("BUYER", "SELLER");

  const resolvedParams = await searchParams;
  const rawPage = Number(resolvedParams.page ?? "1");
  const page = Number.isInteger(rawPage) && rawPage > 0 ? rawPage : 1;

  const [result, productUpdates] = await Promise.all([
    fetchMyOrdersAction({ page, limit: 12 }),
    fetchBuyerProductUpdatesAction(),
  ]);

  if (!result.success) {
    return (
      <Card className="p-8 text-center items-center gap-2">
        <h2 className="font-heading text-h3 text-midnight">
          Could not load purchases
        </h2>
        <p className="text-sm text-slate max-w-md">{result.message}</p>
      </Card>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <BuyerProductUpdatesCard updates={productUpdates} />
      <BuyerPurchasesView
        orders={result.data}
        meta={result.meta}
        initialSelectedOrderId={resolvedParams.order}
      />
    </div>
  );
}

export default function BuyerPurchasesPage(props: BuyerPurchasesPageProps) {
  return (
    <Suspense
      fallback={
        <div className="flex flex-col gap-5">
          <div className="h-14 w-64 rounded-card bg-snow border border-fog animate-pulse" />
          <div className="h-80 rounded-card bg-snow border border-fog animate-pulse" />
        </div>
      }
    >
      <BuyerPurchasesLoader searchParams={props.searchParams} />
    </Suspense>
  );
}