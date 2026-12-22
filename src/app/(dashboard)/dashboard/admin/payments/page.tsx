import { Suspense } from "react";
import { fetchAdminPaymentsAction } from "@/actions/analytics";
import { AdminPaymentsView } from "@/components/dashboard/admin-payments/AdminPaymentsView";
import { Card } from "@/components/ui/card";
import { requireRole } from "@/lib/auth/session";

async function AdminPaymentsLoader() {
  await requireRole("ADMIN");

  const result = await fetchAdminPaymentsAction({ page: 1, limit: 50 });

  if (!result.success) {
    return (
      <Card className="p-8 text-center items-center gap-2">
        <h2 className="font-heading text-h3 text-midnight">
          Could not load payments
        </h2>
        <p className="text-sm text-slate max-w-md">{result.message}</p>
      </Card>
    );
  }

  return <AdminPaymentsView payments={result.data} />;
}

export default function AdminPaymentsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex flex-col gap-5">
          <div className="h-14 w-64 rounded-card bg-snow border border-fog animate-pulse" />
          <div className="h-80 rounded-card bg-snow border border-fog animate-pulse" />
        </div>
      }
    >
      <AdminPaymentsLoader />
    </Suspense>
  );
}