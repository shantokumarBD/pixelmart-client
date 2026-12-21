import { Suspense } from "react";
import { SellerAddProductForm } from "@/components/dashboard/SellerAddProductForm";
import { fetchActiveCategories } from "@/lib/api/catalog";
import { requireRole } from "@/lib/auth/session";

async function AddProductLoader() {
  const session = await requireRole("SELLER");
  const categories = await fetchActiveCategories();

  return (
    <SellerAddProductForm
      categories={categories}
      sellerName={session.user.name || "PixelMart Creator"}
    />
  );
}

export default function SellerAddProductPage() {
  return (
    <Suspense
      fallback={
        <div className="flex flex-col gap-6">
          <div className="h-16 rounded-card bg-snow border border-fog animate-pulse" />
          <div className="h-[520px] rounded-card bg-snow border border-fog animate-pulse" />
        </div>
      }
    >
      <AddProductLoader />
    </Suspense>
  );
}