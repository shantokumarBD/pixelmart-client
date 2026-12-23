import { Suspense } from "react";
import { fetchCompareProductsAction } from "@/actions/wishlist";
import { CompareView } from "@/components/products/CompareView";

interface ComparePageProps {
  searchParams: Promise<{ ids?: string }>;
}

async function CompareLoader({ searchParams }: ComparePageProps) {
  const resolved = await searchParams;
  const ids = (resolved.ids ?? "")
    .split(",")
    .map((id) => id.trim())
    .filter(Boolean)
    .slice(0, 3);

  const result = await fetchCompareProductsAction(ids);
  const products = result.success ? result.products : [];

  return <CompareView initialIds={ids} initialProducts={products} />;
}

export default function ComparePage(props: ComparePageProps) {
  return (
    <Suspense
      fallback={
        <main className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 py-10">
          <div className="h-96 rounded-card bg-snow border border-fog animate-pulse" />
        </main>
      }
    >
      <CompareLoader {...props} />
    </Suspense>
  );
}