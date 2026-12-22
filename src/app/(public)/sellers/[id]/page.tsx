import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { fetchPublicSellerAction } from "@/actions/analytics";
import { PublicSellerView } from "@/components/sellers/PublicSellerView";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const data = await fetchPublicSellerAction(id);

  if (!data) {
    return {
      title: "Creator not found",
      robots: { index: false, follow: false },
    };
  }

  return {
    title: data.seller.storeName,
    description:
      data.seller.storeDescription ||
      data.seller.bio ||
      `Explore digital assets published by ${data.seller.storeName} on PixelMart.`,
  };
}

async function PublicSellerLoader({
  paramsPromise,
}: {
  paramsPromise: Promise<{ id: string }>;
}) {
  const { id } = await paramsPromise;
  const data = await fetchPublicSellerAction(id);

  if (!data) {
    notFound();
  }

  return <PublicSellerView data={data} />;
}

export default function PublicSellerPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <main className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-10 pt-6 pb-20 flex flex-col gap-8 animate-pulse">
          <div className="h-56 rounded-card bg-fog" />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            <div className="h-72 rounded-card bg-fog" />
            <div className="h-72 rounded-card bg-fog" />
            <div className="h-72 rounded-card bg-fog" />
          </div>
        </main>
      }
    >
      <PublicSellerLoader paramsPromise={params} />
    </Suspense>
  );
}