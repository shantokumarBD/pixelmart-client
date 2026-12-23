"use client";

import "./globals.css";
import { Button } from "@/components/ui/button";
import { ROUTES } from "@/constants/domain";

interface GlobalErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function GlobalError({ error, reset }: GlobalErrorProps) {
  return (
    <html lang="en" className="h-full antialiased">
      <body
        style={{ fontFamily: "system-ui, -apple-system, sans-serif" }}
        className="min-h-screen bg-chalk text-midnight antialiased selection:bg-volt selection:text-midnight"
      >
        <main className="flex min-h-screen flex-col items-center justify-center px-6 py-16 text-center">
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

          <span className="mb-3 rounded-full bg-error-tint px-3 py-1 text-xs font-semibold text-error">
            Critical Error
          </span>

          <h1 className="max-w-md text-2xl font-bold tracking-tight text-midnight sm:text-3xl">
            PixelMart hit an unexpected snag
          </h1>

          <p className="mt-2 max-w-md text-sm leading-6 text-slate">
            Something interrupted the application shell. Retry rendering or reload the storefront.
          </p>

          {error.digest ? (
            <p className="mt-2 text-xs text-slate">Reference: {error.digest}</p>
          ) : null}

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Button type="button" onClick={() => reset()}>
              Try again
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                window.location.assign(ROUTES.home);
              }}
            >
              Reload home
            </Button>
          </div>
        </main>
      </body>
    </html>
  );
}