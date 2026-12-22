import { Download, ShieldCheck, Star, Wallet } from "lucide-react";

export function WhyChooseSection() {
  return (
    <section
      aria-label="Why choose PixelMart"
      className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 py-10 flex flex-col gap-6"
    >
      <div className="flex flex-col gap-1">
        <span className="font-heading text-eyebrow uppercase text-slate">
          Why PixelMart
        </span>
        <h2 className="font-heading text-h2 text-midnight">
          Built for craft and speed
        </h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
        <div className="md:col-span-7 bg-volt text-midnight rounded-card p-6 border border-fog/40 flex flex-col justify-between gap-6">
          <span className="w-11 h-11 rounded-input bg-midnight text-volt inline-flex items-center justify-center shrink-0">
            <Wallet size={20} strokeWidth={1.75} aria-hidden="true" />
          </span>
          <div className="flex flex-col gap-1.5">
            <h3 className="font-heading text-h3 text-midnight">
              90% creator revenue share
            </h3>
            <p className="text-sm text-midnight/85 max-w-lg leading-relaxed">
              Independent designers and developers keep 90% of every verified ৳ BDT sale, with transparent 10% platform commission.
            </p>
          </div>
        </div>

        <div className="md:col-span-5 bg-snow border border-fog rounded-card p-6 flex flex-col justify-between gap-6">
          <span className="w-11 h-11 rounded-input bg-mint text-midnight inline-flex items-center justify-center shrink-0">
            <Download size={20} strokeWidth={1.75} aria-hidden="true" />
          </span>
          <div className="flex flex-col gap-1.5">
            <h3 className="font-heading text-h4 text-midnight">
              Instant signed downloads
            </h3>
            <p className="text-sm text-slate leading-relaxed">
              Digital deliverables are stored privately and unlocked with time-limited signed links right after payment confirmation.
            </p>
          </div>
        </div>

        <div className="md:col-span-5 bg-snow border border-fog rounded-card p-6 flex flex-col justify-between gap-6">
          <span className="w-11 h-11 rounded-input bg-sky text-midnight inline-flex items-center justify-center shrink-0">
            <ShieldCheck size={20} strokeWidth={1.75} aria-hidden="true" />
          </span>
          <div className="flex flex-col gap-1.5">
            <h3 className="font-heading text-h4 text-midnight">
              Stripe verified payments
            </h3>
            <p className="text-sm text-slate leading-relaxed">
              Every checkout is validated server-side against live product prices in BDT with zero hidden fees.
            </p>
          </div>
        </div>

        <div className="md:col-span-7 bg-lilac border border-fog rounded-card p-6 flex flex-col justify-between gap-6">
          <span className="w-11 h-11 rounded-input bg-snow text-midnight inline-flex items-center justify-center shrink-0">
            <Star
              size={20}
              strokeWidth={1.75}
              className="text-amber fill-amber"
              aria-hidden="true"
            />
          </span>
          <div className="flex flex-col gap-1.5">
            <h3 className="font-heading text-h3 text-midnight">
              Verified buyer reviews only
            </h3>
            <p className="text-sm text-midnight/85 max-w-lg leading-relaxed">
              Only buyers with confirmed paid orders can publish reviews — keeping every product rating authentic and moderated.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}