"use client";

import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { ROUTES } from "@/constants/domain";
import { authClient } from "@/lib/auth/auth-client";

function getDashboardRoute(role?: string | null): string {
  if (role === "ADMIN") return ROUTES.adminDashboard;
  if (role === "SELLER") return ROUTES.sellerDashboard;
  return ROUTES.buyerDashboard;
}

export default function UnauthorizedPage() {
  const { data: session } = authClient.useSession();
  const user = session?.user as { role?: string | null } | undefined;

  const primaryHref = user ? getDashboardRoute(user.role) : ROUTES.home;
  const primaryLabel = user ? "Go to my dashboard" : "Back to Home";

  const secondaryHref = user ? ROUTES.home : ROUTES.login;
  const secondaryLabel = user ? "Back to Home" : "Login";

  return (
    <main className="flex-1 px-6 py-16 flex flex-col items-center justify-center text-center">
      {/* Pixel lock illustration from N3-states */}
      <svg className="w-20 h-20 mb-5" viewBox="0 0 68 68" fill="none" aria-hidden="true">
        <rect x="22" y="4" width="10" height="10" rx="2" fill="#5B6578" />
        <rect x="34" y="4" width="10" height="10" rx="2" fill="#5B6578" />
        <rect x="14" y="14" width="10" height="10" rx="2" fill="#5B6578" />
        <rect x="42" y="14" width="10" height="10" rx="2" fill="#5B6578" />
        <rect x="10" y="26" width="10" height="10" rx="2" fill="#0B1220" />
        <rect x="22" y="26" width="10" height="10" rx="2" fill="#0B1220" />
        <rect x="34" y="26" width="10" height="10" rx="2" fill="#0B1220" />
        <rect x="46" y="26" width="10" height="10" rx="2" fill="#0B1220" />
        <rect x="10" y="38" width="10" height="10" rx="2" fill="#0B1220" />
        <rect x="22" y="38" width="10" height="10" rx="2" fill="#0B1220" />
        <rect x="34" y="38" width="10" height="10" rx="2" fill="#C8F23D" />
        <rect x="46" y="38" width="10" height="10" rx="2" fill="#0B1220" />
        <rect x="10" y="50" width="10" height="10" rx="2" fill="#0B1220" />
        <rect x="22" y="50" width="10" height="10" rx="2" fill="#0B1220" />
        <rect x="34" y="50" width="10" height="10" rx="2" fill="#0B1220" />
        <rect x="46" y="50" width="10" height="10" rx="2" fill="#0B1220" />
      </svg>

      <span className="px-3 py-1 rounded-full bg-warning-tint font-label text-label-sm text-warning mb-3">
        403 Unauthorized
      </span>

      <h1 className="font-h2 text-h2 text-midnight max-w-md">
        You do not have access to this page
      </h1>

      <p className="font-body text-body-sm text-slate mt-2 max-w-md">
        Sign in with an authorized account or switch to your own dashboard.
      </p>

      <div className="flex flex-wrap items-center justify-center gap-3 mt-6">
        <Link href={primaryHref} className={buttonVariants({ size: "default" })}>
          {primaryLabel}
        </Link>
        <Link
          href={secondaryHref}
          className={buttonVariants({ variant: "outline", size: "default" })}
        >
          {secondaryLabel}
        </Link>
      </div>
    </main>
  );
}