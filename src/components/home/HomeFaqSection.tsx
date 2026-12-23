"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronDown, HelpCircle } from "lucide-react";

const FAQ_ITEMS = [
  {
    q: "How do I receive my files after payment?",
    a: "Every confirmed Stripe BDT payment immediately unlocks time-limited signed download links inside your Buyer Dashboard under My Purchases.",
  },
  {
    q: "Can I re-download a product I already bought?",
    a: "Yes. PixelMart prevents accidental double purchases and lets you generate fresh signed download links anytime from My Purchases.",
  },
  {
    q: "How much do creators earn per sale?",
    a: "Approved independent creators keep 90% of every verified paid sale, with a transparent 10% platform commission.",
  },
  {
    q: "Are product reviews verified?",
    a: "Only buyers with confirmed paid orders can publish or update reviews, and sellers cannot review their own listings.",
  },
] as const;

export function HomeFaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section
      aria-label="Quick frequently asked questions"
      className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 py-10"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-4 flex flex-col gap-3">
          <span className="inline-flex items-center gap-1.5 self-start h-7 px-3 rounded-full bg-mint border border-fog text-xs font-semibold text-midnight">
            <HelpCircle size={14} strokeWidth={1.75} aria-hidden="true" />
            <span>Quick FAQs</span>
          </span>
          <h2 className="font-heading text-h2 text-midnight">
            Questions before you ship
          </h2>
          <p className="text-sm text-slate leading-relaxed">
            Clear answers about BDT checkout, signed downloads, verified ratings, and creator splits.
          </p>
        </div>

        <div className="lg:col-span-8 flex flex-col gap-3">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={item.q}
                className="rounded-card border border-fog bg-snow overflow-hidden"
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left font-heading font-semibold text-sm sm:text-base text-midnight hover:bg-chalk/60 transition-colors cursor-pointer"
                >
                  <span>{item.q}</span>
                  <motion.span
                    animate={{ rotate: isOpen ? 180 : 0 }}
                    transition={{ duration: 0.2 }}
                    className="shrink-0 text-slate"
                  >
                    <ChevronDown className="size-4" />
                  </motion.span>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen ? (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.22 }}
                      className="overflow-hidden"
                    >
                      <p className="px-5 pb-4 text-sm text-slate leading-relaxed border-t border-fog pt-3">
                        {item.a}
                      </p>
                    </motion.div>
                  ) : null}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}