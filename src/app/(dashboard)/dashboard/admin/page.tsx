import { Suspense } from "react";
import { fetchAdminDashboardAction } from "@/actions/analytics";
import { AdminOverviewView } from "@/components/dashboard/admin-overview/AdminOverviewView";
import { Card } from "@/components/ui/card";
import { requireRole } from "@/lib/auth/session";

async function AdminOverviewLoader() {
  await requireRole("ADMIN");

  const result = await fetchAdminDashboardAction();

  if (!result.success) {
    return (
      <Card className="p-8 text-center items-center gap-2">
        <h2 className="font-heading text-h3 text-midnight">
          Could not load Admin Overview
        </h2>
        <p className="text-sm text-slate max-w-md">{result.message}</p>
      </Card>
    );
  }

  return <AdminOverviewView data={result.data} />;
}

export default function AdminDashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="flex flex-col gap-6">
          <div className="h-14 w-64 rounded-card bg-snow border border-fog animate-pulse" />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-4 h-56 rounded-card bg-snow border border-fog animate-pulse" />
            <div className="lg:col-span-8 h-56 rounded-card bg-snow border border-fog animate-pulse" />
          </div>
          <div className="h-64 rounded-card bg-snow border border-fog animate-pulse" />
        </div>
      }
    >
      <AdminOverviewLoader />
    </Suspense>
  );
}