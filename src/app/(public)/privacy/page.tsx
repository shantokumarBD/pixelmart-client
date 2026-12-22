import type { Metadata } from "next";
import Link from "next/link";
import { ROUTES } from "@/constants/domain";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How PixelMart collects, processes, and protects account, order, and payment metadata.",
};

const SECTIONS = [
  {
    title: "Information we collect",
    body: "We store the account information you provide (name, email address, optional profile photo, phone number, and bio) alongside your marketplace orders, seller applications, and verified product reviews.",
  },
  {
    title: "How we use your data",
    body: "Your information is used strictly to authenticate sessions, verify digital asset ownership, generate time-limited download links, moderate storefront listings, and display public creator profiles.",
  },
  {
    title: "Payments & BDT billing",
    body: "All checkouts are processed through Stripe. PixelMart never stores raw card numbers, CVV codes, or billing credentials — only sanitized gateway transaction metadata and payment statuses.",
  },
  {
    title: "Cookies & preferences",
    body: "We use essential HTTP-only authentication cookies for account sessions and local browser storage for your shopping cart items.",
  },
  {
    title: "Your rights & retention",
    body: "You can update your profile fields anytime from your dashboard. For account support or data inquiries, please reach out through our Contact page.",
  },
] as const;

export default function PrivacyPolicyPage() {
  return (
    <main className="w-full max-w-[820px] mx-auto px-4 sm:px-6 pt-10 pb-20 flex flex-col gap-8">
      <header className="flex flex-col gap-2 border-b border-fog pb-6">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate">
          Legal · Last updated December 2026
        </span>
        <h1 className="font-heading text-3xl sm:text-h1 text-midnight">
          Privacy Policy
        </h1>
      </header>

      <div className="flex flex-col gap-6">
        {SECTIONS.map((sec) => (
          <section key={sec.title} className="flex flex-col gap-2">
            <h2 className="font-heading text-h3 text-midnight">{sec.title}</h2>
            <p className="text-sm sm:text-base text-slate leading-relaxed">
              {sec.body}
            </p>
          </section>
        ))}
      </div>

      <div className="pt-4 border-t border-fog text-sm text-slate">
        Questions about this policy?{" "}
        <Link href={ROUTES.contact} className="font-semibold text-iris hover:underline">
          Contact support
        </Link>
        .
      </div>
    </main>
  );
}