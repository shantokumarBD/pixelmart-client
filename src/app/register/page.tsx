import { Suspense } from "react";
import Link from "next/link";
import { RegisterForm } from "@/components/auth/RegisterForm";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ROUTES } from "@/constants/domain";
import { redirectIfAuthenticated } from "@/lib/auth/session";

interface AuthSearchParams {
  callbackUrl?: string | string[];
  redirect?: string | string[];
  returnUrl?: string | string[];
}

function firstParam(value?: string | string[]): string | undefined {
  return typeof value === "string" ? value : undefined;
}

function PixelMartLogo() {
  return (
    <Link
      href={ROUTES.home}
      className="inline-flex items-center gap-2.5 rounded-pill pr-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-volt"
    >
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <rect x="0" y="0" width="8" height="8" fill="#FFFFFF" />
        <rect x="8" y="0" width="8" height="8" fill="#FFFFFF" />
        <path d="M16 0H20C22.2091 0 24 1.79086 24 4V8H16V0Z" fill="#C8F23D" />
        <rect x="0" y="8" width="8" height="8" fill="#FFFFFF" />
        <path d="M16 8H24V12C24 14.2091 22.2091 16 20 16H16V8Z" fill="#FFFFFF" />
        <rect x="0" y="16" width="8" height="8" fill="#FFFFFF" />
      </svg>
      <span className="font-h3 text-h3 text-snow tracking-tight">PixelMart</span>
    </Link>
  );
}

const SHOWCASE_PILLS = [
  { tag: "FIG", label: "UI Kits & Design Systems", bg: "bg-lilac" },
  { tag: "HTML", label: "Website & SaaS Templates", bg: "bg-mint" },
  { tag: "PDF", label: "E-Books & Technical Guides", bg: "bg-butter" },
] as const;

async function RegisterGate({
  searchParamsPromise,
}: {
  searchParamsPromise: Promise<AuthSearchParams>;
}) {
  const params = await searchParamsPromise;
  const callbackUrl =
    firstParam(params.callbackUrl) ??
    firstParam(params.redirect) ??
    firstParam(params.returnUrl);

  await redirectIfAuthenticated(callbackUrl);
  return <RegisterForm />;
}

export default function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<AuthSearchParams>;
}) {
  return (
    <main className="min-h-screen w-full grid grid-cols-1 lg:grid-cols-12 bg-chalk">
      {/* Mobile compact header */}
      <header className="lg:hidden bg-midnight text-snow px-6 py-5 flex flex-col gap-2">
        <PixelMartLogo />
        <div>
          <h1 className="font-h2 text-h2 text-snow">Create your account</h1>
          <p className="font-body text-body-sm text-fog mt-1">
            Publish digital assets or build your curated library.
          </p>
        </div>
      </header>

      {/* Desktop midnight showcase panel */}
      <section
        aria-label="PixelMart brand showcase"
        className="hidden lg:flex lg:col-span-6 bg-midnight text-snow p-12 flex-col justify-between"
      >
        <div>
          <PixelMartLogo />
        </div>

        <div className="flex flex-col gap-8 max-w-[460px] my-auto">
          <div className="flex flex-col gap-3">
            <h1 className="font-h1 text-h1 text-snow">
              Join a marketplace made by creators.
            </h1>
            <p className="font-body text-body text-fog">
              Publish digital assets, earn directly in BDT, or build your own curated library.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3" aria-hidden="true">
            {SHOWCASE_PILLS.map((item) => (
              <div
                key={item.tag}
                className="flex items-center justify-between p-3.5 rounded-card bg-snow/5 border border-snow/10"
              >
                <div className="flex items-center gap-3">
                  <span
                    className={`h-7 px-3 rounded-full ${item.bg} text-midnight font-label text-label-sm inline-flex items-center`}
                  >
                    {item.tag}
                  </span>
                  <span className="font-label text-label-md text-snow">
                    {item.label}
                  </span>
                </div>
                <span className="w-2 h-2 rounded-full bg-volt" />
              </div>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between text-fog font-caption text-caption">
          <span>Instant digital downloads · Verified creators</span>
          <span>PixelMart © 2026</span>
        </div>
      </section>

      {/* Right chalk form column */}
      <section
        aria-label="Registration form"
        className="lg:col-span-6 bg-chalk flex items-center justify-center p-4 sm:p-6"
      >
        <Card className="w-full max-w-[480px] [--card-spacing:--spacing(5)] sm:[--card-spacing:--spacing(6)]">
          <CardHeader>
            <CardTitle>Create your account</CardTitle>
            <CardDescription>
              Start buying and selling digital assets on PixelMart.
            </CardDescription>
          </CardHeader>

          <CardContent>
            <Suspense
              fallback={
                <p className="font-body text-body-sm text-slate py-6 text-center">
                  Loading registration form...
                </p>
              }
            >
              <RegisterGate searchParamsPromise={searchParams} />
            </Suspense>
          </CardContent>
        </Card>
      </section>
    </main>
  );
}