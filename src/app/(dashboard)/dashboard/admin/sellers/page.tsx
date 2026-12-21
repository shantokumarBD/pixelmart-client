import { Suspense } from "react";
import { fetchSellerApplications } from "@/actions/adminSellers";
import { AdminSellerApplicationsView } from "@/components/dashboard/AdminSellerApplicationsView";
import { requireRole } from "@/lib/auth/session";

async function AdminSellersLoader() {
  await requireRole("ADMIN");
  const applications = await fetchSellerApplications();

  if (!applications) {
    return (
      <div className="bg-snow border border-fog rounded-card p-8 text-center flex flex-col gap-2">
        <h2 className="font-heading text-h3 text-midnight">
          Could not load seller applications
        </h2>
        <p className="text-sm text-slate">
          Make sure PixelMart server is running on port 8000 and refresh the page.
        </p>
      </div>
    );
  }

  return <AdminSellerApplicationsView initialApplications={applications} />;
}

export default function AdminSellerApplicationsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex flex-col gap-6">
          <div className="h-20 rounded-card bg-snow border border-fog animate-pulse" />
          <div className="h-96 rounded-card bg-snow border border-fog animate-pulse" />
        </div>
      }
    >
      <AdminSellersLoader />
    </Suspense>
  );
}