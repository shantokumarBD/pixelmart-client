import { Suspense, type ReactNode } from "react";
import { redirect } from "next/navigation";
import { ROUTES } from "@/constants/domain";
import { requireAuth } from "@/lib/auth/session";

async function DashboardRedirectLoader(): Promise<ReactNode> {
  const session = await requireAuth(ROUTES.dashboard);
  const role = session.user.role;

  if (role === "ADMIN") {
    redirect(ROUTES.adminDashboard);
  }
  if (role === "SELLER") {
    redirect(ROUTES.sellerDashboard);
  }
  redirect(ROUTES.buyerDashboard);
}

export default function DashboardEntryPage() {
  return (
    <Suspense
      fallback={
        <div className="h-44 rounded-card bg-snow border border-fog animate-pulse" />
      }
    >
      <DashboardRedirectLoader />
    </Suspense>
  );
}