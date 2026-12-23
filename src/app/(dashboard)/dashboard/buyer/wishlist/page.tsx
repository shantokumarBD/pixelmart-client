import { Suspense } from "react";
import { fetchMyWishlistAction } from "@/actions/wishlist";
import { BuyerWishlistView } from "@/components/dashboard/buyer-wishlist/BuyerWishlistView";
import { Card } from "@/components/ui/card";
import { requireRole } from "@/lib/auth/session";

async function BuyerWishlistLoader() {
  await requireRole("BUYER");

  const result = await fetchMyWishlistAction();
  if (!result.success) {
    return (
      <Card className="p-8 text-center items-center gap-2">
        <h2 className="font-heading text-h3 text-midnight">
          Could not load wishlist
        </h2>
        <p className="text-sm text-slate max-w-md">{result.message}</p>
      </Card>
    );
  }

  return <BuyerWishlistView initialProducts={result.products} />;
}

export default function BuyerWishlistPage() {
  return (
    <Suspense
      fallback={
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="h-72 rounded-card bg-snow border border-fog animate-pulse" />
          <div className="h-72 rounded-card bg-snow border border-fog animate-pulse" />
          <div className="h-72 rounded-card bg-snow border border-fog animate-pulse" />
        </div>
      }
    >
      <BuyerWishlistLoader />
    </Suspense>
  );
}