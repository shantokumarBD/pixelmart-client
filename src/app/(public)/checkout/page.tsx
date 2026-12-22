import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { CheckoutView } from "@/components/checkout/CheckoutView";
import { ROUTES } from "@/constants/domain";
import { requireAuth } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Checkout",
  robots: {
    index: false,
    follow: false,
  },
};

function CheckoutFallback() {
  return (
    <main className="w-full max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-10 pt-8 pb-24 flex flex-col gap-6">
      <div className="h-6 w-56 rounded-full bg-fog animate-pulse" />
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 h-72 rounded-card bg-snow border border-fog animate-pulse" />
        <div className="lg:col-span-5 h-72 rounded-card bg-snow border border-fog animate-pulse" />
      </div>
    </main>
  );
}

async function CheckoutGate() {
  const session = await requireAuth(ROUTES.checkout);

  if (session.user.status === "BLOCKED" || session.user.role !== "BUYER") {
    redirect(ROUTES.unauthorized);
  }

  return <CheckoutView />;
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={<CheckoutFallback />}>
      <CheckoutGate />
    </Suspense>
  );
}