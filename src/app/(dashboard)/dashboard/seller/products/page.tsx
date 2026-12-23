import { Suspense } from "react";
import { fetchSellerProductsAction } from "@/actions/sellerProducts";
import { SellerProductsView } from "@/components/dashboard/seller-products/SellerProductsView";
import { Card } from "@/components/ui/card";
import { fetchActiveCategories } from "@/lib/api/catalog";
import { requireRole } from "@/lib/auth/session";

async function SellerProductsLoader() {
  await requireRole("SELLER");
  const [products, categories] = await Promise.all([
    fetchSellerProductsAction(),
    fetchActiveCategories(),
  ]);

  if (!products) {
    return (
      <Card className="p-8 text-center items-center gap-2">
        <h2 className="font-heading text-h3 text-midnight">
          Could not load your products
        </h2>
        <p className="text-sm text-slate">
          Make sure PixelMart server is running on port 8000 and refresh the
          page.
        </p>
      </Card>
    );
  }

  return (
    <SellerProductsView
      initialProducts={products}
      categories={categories}
    />
  );
}

export default function SellerProductsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex flex-col gap-6">
          <div className="h-20 rounded-card bg-snow border border-fog animate-pulse" />
          <div className="h-96 rounded-card bg-snow border border-fog animate-pulse" />
        </div>
      }
    >
      <SellerProductsLoader />
    </Suspense>
  );
}