import { Suspense } from "react";
import { fetchAdminOrdersAction } from "@/actions/analytics";
import { fetchAdminCouponsAction } from "@/actions/coupons";
import { AdminOrdersTabs } from "@/components/dashboard/admin-orders/AdminOrdersTabs";
import { Card } from "@/components/ui/card";
import { requireRole } from "@/lib/auth/session";

async function AdminOrdersLoader() {
  await requireRole("ADMIN");

  const [ordersResult, coupons] = await Promise.all([
    fetchAdminOrdersAction({ page: 1, limit: 50 }),
    fetchAdminCouponsAction(),
  ]);

  if (!ordersResult.success) {
    return (
      <Card className="p-8 text-center items-center gap-2">
        <h2 className="font-heading text-h3 text-midnight">
          Could not load orders
        </h2>
        <p className="text-sm text-slate max-w-md">{ordersResult.message}</p>
      </Card>
    );
  }

  return (
    <AdminOrdersTabs
      initialOrders={ordersResult.data}
      initialCoupons={coupons ?? []}
    />
  );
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