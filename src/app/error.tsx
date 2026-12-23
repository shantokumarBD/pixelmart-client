"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button, buttonVariants } from "@/components/ui/button";
import { ROUTES } from "@/constants/domain";

interface RouteErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function RouteError({ error, reset }: RouteErrorProps) {
  const router = useRouter();

  function handleRetry(): void {
    router.refresh();
    reset();
  }

  return (
    <main className="flex min-h-screen flex-1 flex-col items-center justify-center bg-chalk px-6 py-16 text-center">
      <svg
        className="mb-5 h-20 w-24"
        viewBox="0 0 96 80"
        fill="none"
        aria-hidden="true"
      >
        {/* Left broken half */}
        <rect x="10" y="22" width="10" height="10" rx="2" fill="#0B1220" />
        <rect x="22" y="22" width="10" height="10" rx="2" fill="#0B1220" />
        <rect x="10" y="34" width="10" height="10" rx="2" fill="#0B1220" />
        <rect x="22" y="34" width="10" height="10" rx="2" fill="#E3E6DD" />
        <rect x="10" y="46" width="10" height="10" rx="2" fill="#0B1220" />
        <rect x="22" y="46" width="10" height="10" rx="2" fill="#0B1220" />
        <rect x="34" y="46" width="10" height="10" rx="2" fill="#0B1220" />
        {/* Displaced right half */}
        <rect x="52" y="16" width="10" height="10" rx="2" fill="#C8F23D" />
        <rect x="64" y="26" width="10" height="10" rx="2" fill="#0B1220" />
        <rect x="76" y="26" width="10" height="10" rx="2" fill="#0B1220" />
        <rect x="64" y="38" width="10" height="10" rx="2" fill="#FFDDE8" />
        <rect x="76" y="38" width="10" height="10" rx="2" fill="#0B1220" />
        <rect x="52" y="50" width="10" height="10" rx="2" fill="#0B1220" />
        <rect x="64" y="50" width="10" height="10" rx="2" fill="#0B1220" />
        <rect x="76" y="50" width="10" height="10" rx="2" fill="#0B1220" />
        {/* Spark square */}
        <rect x="40" y="10" width="8" height="8" rx="2" fill="#C81E1E" />
      </svg>

      <span className="mb-3 rounded-full bg-error-tint px-3 py-1 font-label text-label-sm text-error">
        Error
      </span>

      <h1 className="max-w-md font-h2 text-h2 text-midnight">
        Something went wrong
      </h1>

      <p className="mt-2 max-w-md font-body text-body-sm text-slate">
        We hit an unexpected issue loading this view. Try again or return to the storefront.
      </p>

      {error.digest ? (
        <p className="mt-2 font-caption text-caption text-slate">
          Reference: {error.digest}
        </p>
      ) : null}

      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <Button type="button" onClick={handleRetry}>
          Try again
        </Button>
        <Link
          href={ROUTES.home}
          className={buttonVariants({ variant: "outline", size: "default" })}
        >
          Go home
        </Link>
      </div>
    </main>
  );
}