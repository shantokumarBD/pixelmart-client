import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCheckoutStatusAction } from "@/actions/orders";
import { PaymentFailedView } from "@/components/payment/PaymentFailedView";
import { ROUTES } from "@/constants/domain";
import { requireAuth } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Payment Failed",
  robots: {
    index: false,
    follow: false,
  },
};

interface PaymentFailedPageProps {
  searchParams: Promise<{ session_id?: string }>;
}

function PaymentFailedFallback() {
  return (
    <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12 py-14 flex items-center justify-center">
      <div className="w-full max-w-[560px] h-80 rounded-card bg-snow border border-fog animate-pulse" />
    </main>
  );
}

async function PaymentFailedLoader({ searchParams }: PaymentFailedPageProps) {
  const { session_id: sessionId } = await searchParams;
  const callbackUrl = sessionId
    ? `${ROUTES.paymentFailed}?session_id=${encodeURIComponent(sessionId)}`
    : ROUTES.paymentFailed;

  const session = await requireAuth(callbackUrl);

  if (session.user.status === "BLOCKED" || session.user.role !== "BUYER") {
    redirect(ROUTES.unauthorized);
  }

  let orderCode: string | null = null;

  if (sessionId) {
    const statusRes = await getCheckoutStatusAction(sessionId);
    if (statusRes.success) {
      if (statusRes.data.payment.status === "PAID") {
        redirect(
          `${ROUTES.paymentSuccess}?session_id=${encodeURIComponent(sessionId)}`
        );
      }
      orderCode = statusRes.data.order.orderCode;
    }
  }

  return <PaymentFailedView orderCode={orderCode} />;
}

export default function PaymentFailedPage({
  searchParams,
}: PaymentFailedPageProps) {
  return (
    <Suspense fallback={<PaymentFailedFallback />}>
      <PaymentFailedLoader searchParams={searchParams} />
    </Suspense>
  );
}