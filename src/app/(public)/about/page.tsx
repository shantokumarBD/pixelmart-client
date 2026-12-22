import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Lock, ShieldCheck, Sparkles } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ROUTES } from "@/constants/domain";

export const metadata: Metadata = {
  title: "About PixelMart",
  description:
    "Learn how PixelMart helps independent creators sell UI kits, templates, and digital assets in BDT.",
};

const PRINCIPLES = [
  {
    title: "Fair 90 / 10 splits",
    description:
      "Creators keep 90% of every verified sale while a flat 10% fee covers hosting, storage, and payment processing.",
    tint: "bg-volt",
  },
  {
    title: "Private, signed files",
    description:
      "Digital deliverables stay protected in private storage and unlock only through short-lived signed download links.",
    tint: "bg-mint",
  },
  {
    title: "Verified reviews",
    description:
      "Only confirmed buyers who completed payment can review products, keeping catalog ratings authentic.",
    tint: "bg-sky",
  },
  {
    title: "Creator-first workflow",
    description:
      "Publish assets with live card previews, clear moderation feedback, and transparent BDT sales ledgers.",
    tint: "bg-lilac",
  },
] as const;

export default function AboutPage() {
  return (
    <main className="w-full max-w-[1120px] mx-auto px-4 sm:px-6 pt-10 pb-20 flex flex-col gap-12">
      {/* Hero */}
      <section className="flex flex-col gap-4 max-w-3xl">
        <span className="inline-flex items-center gap-2 self-start h-7 px-3 rounded-full bg-lilac border border-fog text-xs font-semibold text-midnight">
          <Sparkles size={14} strokeWidth={1.75} aria-hidden="true" />
          <span>About PixelMart</span>
        </span>
        <h1 className="font-heading text-3xl sm:text-h1 text-midnight leading-tight">
          A marketplace where makers get paid fairly
        </h1>
        <p className="text-base sm:text-lg text-slate leading-relaxed">
          PixelMart connects designers, developers, and digital authors with teams looking for ready-to-ship assets priced transparently in ৳ BDT.
        </p>
      </section>

      {/* Four Principles */}
      <section aria-label="Core principles" className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        {PRINCIPLES.map((item) => (
          <Card key={item.title} className="p-6 gap-3">
            <span
              className={`w-10 h-10 rounded-input ${item.tint} border border-fog text-midnight inline-flex items-center justify-center`}
            >
              <CheckCircle2 size={18} strokeWidth={1.75} aria-hidden="true" />
            </span>
            <h2 className="font-heading text-h4 text-midnight">{item.title}</h2>
            <p className="text-sm text-slate leading-relaxed">
              {item.description}
            </p>
          </Card>
        ))}
      </section>

      {/* How we keep it safe */}
      <section className="bg-midnight text-snow rounded-card p-6 sm:p-10 flex flex-col gap-6">
        <h2 className="font-heading text-h2 text-snow">
          How we keep every order safe
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="rounded-input bg-snow/10 border border-snow/15 p-5 flex flex-col gap-2">
            <Lock size={20} strokeWidth={1.75} className="text-volt" aria-hidden="true" />
            <h3 className="font-heading text-h4 text-snow">Private files</h3>
            <p className="text-xs sm:text-sm text-fog leading-relaxed">
              Original ZIP, Figma, and code packages are never exposed on public URLs.
            </p>
          </div>
          <div className="rounded-input bg-snow/10 border border-snow/15 p-5 flex flex-col gap-2">
            <ShieldCheck size={20} strokeWidth={1.75} className="text-volt" aria-hidden="true" />
            <h3 className="font-heading text-h4 text-snow">Verified payments</h3>
            <p className="text-xs sm:text-sm text-fog leading-relaxed">
              Every order amount is recomputed server-side and verified with Stripe before unlocking assets.
            </p>
          </div>
          <div className="rounded-input bg-snow/10 border border-snow/15 p-5 flex flex-col gap-2">
            <CheckCircle2 size={20} strokeWidth={1.75} className="text-volt" aria-hidden="true" />
            <h3 className="font-heading text-h4 text-snow">Reviewed products</h3>
            <p className="text-xs sm:text-sm text-fog leading-relaxed">
              Admins inspect product submissions before they go live in the storefront catalog.
            </p>
          </div>
        </div>
      </section>

      {/* CTA */}
      <Card className="p-6 sm:p-8 flex-col sm:flex-row sm:items-center justify-between gap-4 bg-mint">
        <div className="flex flex-col gap-1">
          <h2 className="font-heading text-h3 text-midnight">
            Ready to explore or start selling?
          </h2>
          <p className="text-sm text-midnight/80">
            Browse curated digital products or submit your creator application.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <Link
            href={ROUTES.explore}
            className={buttonVariants({ variant: "default", size: "default" })}
          >
            <span>Explore Products</span>
            <ArrowRight size={16} strokeWidth={1.75} aria-hidden="true" />
          </Link>
          <Link
            href={ROUTES.becomeSeller}
            className={buttonVariants({ variant: "outline", size: "default" })}
          >
            Become a Seller
          </Link>
        </div>
      </Card>
    </main>
  );
}