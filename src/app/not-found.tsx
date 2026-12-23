import { Suspense } from "react";
import Link from "next/link";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { buttonVariants } from "@/components/ui/button";
import { ROUTES } from "@/constants/domain";

export default function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col bg-chalk">
      <Suspense fallback={<div className="h-24" />}>
        <Navbar />
      </Suspense>

      <main className="flex flex-1 flex-col items-center justify-center px-6 py-16 text-center">
        <svg
          className="mb-5 h-16 w-48"
          viewBox="0 0 180 60"
          fill="none"
          aria-hidden="true"
        >
          {/* First 4 */}
          <rect x="6" y="4" width="10" height="10" rx="2" fill="#0B1220" />
          <rect x="6" y="16" width="10" height="10" rx="2" fill="#0B1220" />
          <rect x="6" y="28" width="10" height="10" rx="2" fill="#0B1220" />
          <rect x="18" y="28" width="10" height="10" rx="2" fill="#0B1220" />
          <rect x="30" y="4" width="10" height="10" rx="2" fill="#0B1220" />
          <rect x="30" y="16" width="10" height="10" rx="2" fill="#0B1220" />
          <rect x="30" y="28" width="10" height="10" rx="2" fill="#C8F23D" />
          <rect x="30" y="40" width="10" height="10" rx="2" fill="#0B1220" />
          {/* Middle 0 */}
          <rect x="68" y="4" width="10" height="10" rx="2" fill="#0B1220" />
          <rect x="80" y="4" width="10" height="10" rx="2" fill="#0B1220" />
          <rect x="92" y="4" width="10" height="10" rx="2" fill="#0B1220" />
          <rect x="68" y="16" width="10" height="10" rx="2" fill="#0B1220" />
          <rect x="92" y="16" width="10" height="10" rx="2" fill="#0B1220" />
          <rect x="68" y="28" width="10" height="10" rx="2" fill="#0B1220" />
          <rect x="92" y="28" width="10" height="10" rx="2" fill="#0B1220" />
          <rect x="68" y="40" width="10" height="10" rx="2" fill="#0B1220" />
          <rect x="80" y="40" width="10" height="10" rx="2" fill="#C8F23D" />
          <rect x="92" y="40" width="10" height="10" rx="2" fill="#0B1220" />
          {/* Second 4 */}
          <rect x="130" y="4" width="10" height="10" rx="2" fill="#0B1220" />
          <rect x="130" y="16" width="10" height="10" rx="2" fill="#0B1220" />
          <rect x="130" y="28" width="10" height="10" rx="2" fill="#0B1220" />
          <rect x="142" y="28" width="10" height="10" rx="2" fill="#0B1220" />
          <rect x="154" y="4" width="10" height="10" rx="2" fill="#C8F23D" />
          <rect x="154" y="16" width="10" height="10" rx="2" fill="#0B1220" />
          <rect x="154" y="28" width="10" height="10" rx="2" fill="#0B1220" />
          <rect x="154" y="40" width="10" height="10" rx="2" fill="#0B1220" />
        </svg>

        <span className="mb-3 rounded-full bg-lilac px-3 py-1 font-label text-label-sm text-midnight">
          404 Not Found
        </span>

        <h1 className="max-w-md font-h2 text-h2 text-midnight">
          Page not found
        </h1>

        <p className="mt-2 max-w-md font-body text-body-sm text-slate">
          This URL does not exist or the product listing was removed by its creator.
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Link href={ROUTES.home} className={buttonVariants({ size: "default" })}>
            Back to Home
          </Link>
          <Link
            href={ROUTES.explore}
            className={buttonVariants({ variant: "outline", size: "default" })}
          >
            Explore Products
          </Link>
        </div>
      </main>

      <Footer />
    </div>
  );
}