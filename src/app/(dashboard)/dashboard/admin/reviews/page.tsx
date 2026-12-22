import { Suspense } from "react";
import { fetchAdminReviewsAction } from "@/actions/reviews";
import { AdminReviewsView } from "@/components/dashboard/admin-reviews/AdminReviewsView";
import { Card } from "@/components/ui/card";
import { requireRole } from "@/lib/auth/session";

async function AdminReviewsLoader() {
  await requireRole("ADMIN");

  const result = await fetchAdminReviewsAction({ page: 1, limit: 50 });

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

  return <AdminReviewsView initialReviews={result.data} />;
}

export default function AdminReviewsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex flex-col gap-5">
          <div className="h-14 w-64 rounded-card bg-snow border border-fog animate-pulse" />
          <div className="h-80 rounded-card bg-snow border border-fog animate-pulse" />
        </div>
      }
    >
      <AdminReviewsLoader />
    </Suspense>
  );
}