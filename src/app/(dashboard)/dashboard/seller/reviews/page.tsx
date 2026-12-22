import { Suspense } from "react";
import { fetchSellerReviewsAction } from "@/actions/reviews";
import { SellerReviewsView } from "@/components/dashboard/seller-reviews/SellerReviewsView";
import { Card } from "@/components/ui/card";
import { requireRole } from "@/lib/auth/session";

async function SellerReviewsLoader() {
  await requireRole("SELLER");

  const result = await fetchSellerReviewsAction({ page: 1, limit: 50 });

  if (!result.success) {
    return (
      <Card className="p-8 text-center items-center gap-2">
        <h2 className="font-heading text-h3 text-midnight">
          Could not load reviews
        </h2>
        <p className="text-sm text-slate max-w-md">{result.message}</p>
      </Card>
    );
  }

  return <SellerReviewsView reviews={result.data} />;
}

export default function SellerReviewsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex flex-col gap-5">
          <div className="h-24 rounded-card bg-snow border border-fog animate-pulse" />
          <div className="h-72 rounded-card bg-snow border border-fog animate-pulse" />
        </div>
      }
    >
      <SellerReviewsLoader />
    </Suspense>
  );
}