import { Suspense } from "react";
import { fetchAdminProducts } from "@/actions/adminProducts";
import { AdminProductsView } from "@/components/dashboard/AdminProductsView";
import { requireRole } from "@/lib/auth/session";

async function AdminProductsLoader() {
  await requireRole("ADMIN");
  const products = await fetchAdminProducts();

  if (!products) {
    return (
      <div className="bg-snow border border-fog rounded-card p-8 text-center flex flex-col gap-2">
        <h2 className="font-heading text-h3 text-midnight">
          Could not load products
        </h2>
        <p className="text-sm text-slate">
          Make sure PixelMart server is running on port 8000 and refresh the page.
        </p>
      </div>
    );
  }

  return <AdminProductsView initialProducts={products} />;
}

export default function AdminProductsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex flex-col gap-6">
          <div className="h-20 rounded-card bg-snow border border-fog animate-pulse" />
          <div className="h-96 rounded-card bg-snow border border-fog animate-pulse" />
        </div>
      }
    >
      <AdminProductsLoader />
    </Suspense>
  );
}