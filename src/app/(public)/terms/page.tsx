import type { Metadata } from "next";
import Link from "next/link";
import { ROUTES } from "@/constants/domain";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description:
    "Platform terms governing buyer purchases, creator listings, 10% platform commission, and moderation on PixelMart.",
};

const TERMS = [
  {
    title: "Accounts",
    body: "You are responsible for keeping your login credentials secure. PixelMart reserves the right to suspend or block accounts that abuse checkout, upload malicious files, or violate marketplace policies.",
  },
  {
    title: "Buying digital products",
    body: "Every purchase grants access to download the verified digital package through your Buyer Dashboard once Stripe confirms payment. Duplicate purchases of an already-owned product are prevented automatically.",
  },
  {
    title: "Selling & 10% platform fee",
    body: "Approved sellers set product pricing in ৳ BDT (minimum ৳100). PixelMart deducts a flat 10% platform commission on verified paid sales and credits 90% as net creator earnings.",
  },
  {
    title: "Reviews & moderation",
    body: "Only verified buyers may leave one review per purchased product. Administrators may soft-remove reviews or archive listings that violate quality or community standards.",
  },
  {
    title: "Prohibited content",
    body: "Pirated, copyrighted third-party materials without distribution rights, or harmful executable payloads are strictly prohibited and will result in listing removal.",
  },
] as const;

export default function TermsPage() {
  return (
    <main className="w-full max-w-[820px] mx-auto px-4 sm:px-6 pt-10 pb-20 flex flex-col gap-8">
      <header className="flex flex-col gap-2 border-b border-fog pb-6">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate">
          Legal · Last updated December 2026
        </span>
        <h1 className="font-heading text-3xl sm:text-h1 text-midnight">
          Terms &amp; Conditions
        </h1>
      </header>

      <div className="flex flex-col gap-6">
        {TERMS.map((item) => (
          <section key={item.title} className="flex flex-col gap-2">
            <h2 className="font-heading text-h3 text-midnight">{item.title}</h2>
            <p className="text-sm sm:text-base text-slate leading-relaxed">
              {item.body}
            </p>
          </section>
        ))}
      </div>

      <div className="pt-4 border-t border-fog text-sm text-slate">
        Need clarification?{" "}
        <Link href={ROUTES.contact} className="font-semibold text-iris hover:underline">
          Reach out to us
        </Link>
        .
      </div>
    </main>
  );
}