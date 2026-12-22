import { Suspense } from "react";
import { fetchAdminOrdersAction } from "@/actions/analytics";
import { AdminOrdersView } from "@/components/dashboard/admin-orders/AdminOrdersView";
import { Card } from "@/components/ui/card";
import { requireRole } from "@/lib/auth/session";

async function AdminOrdersLoader() {
  await requireRole("ADMIN");

  const result = await fetchAdminOrdersAction({ page: 1, limit: 50 });

  if (!result.success) {
    return (
      <Card className="p-8 text-center items-center gap-2">
        <h2 className="font-heading text-h3 text-midnight">
          Could not load orders
        </h2>
        <p className="text-sm text-slate max-w-md">{result.message}</p>
      </Card>
    );
  }

  return <AdminOrdersView orders={result.data} />;
}

export default function AdminOrdersPage() {
  return (
    <Suspense
      fallback={
        <div className="flex flex-col gap-5">
          <div className="h-14 w-64 rounded-card bg-snow border border-fog animate-pulse" />
          <div className="h-80 rounded-card bg-snow border border-fog animate-pulse" />
        </div>
      }
    >
      <AdminOrdersLoader />
    </Suspense>
  );
}