import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCheckoutStatusAction } from "@/actions/orders";
import { PaymentSuccessView } from "@/components/payment/PaymentSuccessView";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ROUTES } from "@/constants/domain";
import { requireAuth } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Payment Confirmation",
  robots: {
    index: false,
    follow: false,
  },
};

interface PaymentSuccessPageProps {
  searchParams: Promise<{ session_id?: string }>;
}

function PaymentSuccessFallback() {
  return (
    <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12 py-14 flex items-center justify-center">
      <div className="w-full max-w-[560px] h-96 rounded-card bg-snow border border-fog animate-pulse" />
    </main>
  );
}

async function PaymentSuccessLoader({
  searchParams,
}: PaymentSuccessPageProps) {
  const { session_id: sessionId } = await searchParams;
  const callbackUrl = sessionId
    ? `${ROUTES.paymentSuccess}?session_id=${encodeURIComponent(sessionId)}`
    : ROUTES.paymentSuccess;

  const session = await requireAuth(callbackUrl);

  if (session.user.status === "BLOCKED" || session.user.role !== "BUYER") {
    redirect(ROUTES.unauthorized);
  }

  if (!sessionId) {
    return (
      <main className="flex-1 w-full px-4 py-14 flex items-center justify-center">
        <Card className="w-full max-w-[520px] p-8 items-center text-center gap-4">
          <h1 className="font-h2 text-h2 text-midnight">
            Payment session not found
          </h1>
          <p className="font-body text-body-sm text-slate">
            Check your purchases page for completed orders or continue browsing.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <Link
              href={ROUTES.buyerPurchases}
              className={buttonVariants({ className: "h-11 px-6" })}
            >
              Go to My Downloads
            </Link>
            <Link
              href={ROUTES.explore}
              className={buttonVariants({
                variant: "outline",
                className: "h-11 px-6",
              })}
            >
              Explore Products
            </Link>
          </div>
        </Card>
      </main>
    );
  }

  const result = await getCheckoutStatusAction(sessionId);

  if (!result.success) {
    return (
      <main className="flex-1 w-full px-4 py-14 flex items-center justify-center">
        <Card className="w-full max-w-[520px] p-8 items-center text-center gap-4">
          <h1 className="font-h2 text-h2 text-midnight">
            Could not verify payment
          </h1>
          <p className="font-body text-body-sm text-slate">{result.message}</p>
          <Link
            href={ROUTES.buyerPurchases}
            className={buttonVariants({ className: "h-11 px-6" })}
          >
            Check My Purchases
          </Link>
        </Card>
      </main>
    );
  }

  const status = result.data.payment.status;
  if (status === "FAILED") {
    redirect(
      `${ROUTES.paymentFailed}?session_id=${encodeURIComponent(sessionId)}`
    );
  }
  if (status === "CANCELLED") {
    redirect(
      `${ROUTES.paymentCancelled}?session_id=${encodeURIComponent(sessionId)}`
    );
  }

  return (
    <PaymentSuccessView initialStatus={result.data} sessionId={sessionId} />
  );
}

export default function PaymentSuccessPage({
  searchParams,
}: PaymentSuccessPageProps) {
  return (
    <Suspense fallback={<PaymentSuccessFallback />}>
      <PaymentSuccessLoader searchParams={searchParams} />
    </Suspense>
  );
}