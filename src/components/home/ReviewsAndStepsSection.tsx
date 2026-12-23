"use client";

import Link from "next/link";
import { useState } from "react";
import { motion } from "motion/react";
import {
  ArrowLeft,
  ArrowRight,
  Compass,
  Download,
  MessageSquare,
  ShoppingBag,
} from "lucide-react";
import { StarRating } from "@/components/reviews/StarRating";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ROUTES } from "@/constants/domain";
import type { HomeReview } from "@/validations/review";

const STEPS = [
  {
    step: "01",
    title: "Find the right asset",
    description:
      "Search by category, file type, or price in BDT across curated UI kits, templates, and source code.",
    icon: Compass,
    tint: "bg-sky",
  },
  {
    step: "02",
    title: "Checkout securely",
    description:
      "Pay seamlessly via Stripe Checkout with transparent pricing and instant server verification.",
    icon: ShoppingBag,
    tint: "bg-mint",
  },
  {
    step: "03",
    title: "Download & ship fast",
    description:
      "Access your purchased files anytime from your Buyer Dashboard with secure download links.",
    icon: Download,
    tint: "bg-lilac",
  },
] as const;

export function ReviewsAndStepsSection({
  reviews,
}: {
  reviews: HomeReview[];
}) {
  const list = reviews.slice(0, 6);
  const [page, setPage] = useState(0);
  const maxSlide = Math.max(0, list.length - 3);

  function handlePrev() {
    setPage((prev) => (prev <= 0 ? maxSlide : prev - 1));
  }

  function handleNext() {
    setPage((prev) => (prev >= maxSlide ? 0 : prev + 1));
  }

  return (
    <div className="w-full flex flex-col">
      {/* Customer Reviews Slider (Dynamic from MongoDB) */}
      <section
        aria-label="Customer reviews"
        className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 py-10 flex flex-col gap-6 overflow-hidden"
      >
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="flex flex-col gap-1">
            <span className="font-heading text-eyebrow uppercase text-slate">
              Verified Reviews
            </span>
            <h2 className="font-heading text-h2 text-midnight">
              Trusted by makers &amp; teams
            </h2>
          </div>

          <div className="flex items-center gap-2">
            {maxSlide > 0 ? (
              <>
                <Button
                  type="button"
                  variant="outline"
                  size="icon-sm"
                  aria-label="Previous reviews"
                  onClick={handlePrev}
                >
                  <ArrowLeft className="size-4" />
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="icon-sm"
                  aria-label="Next reviews"
                  onClick={handleNext}
                >
                  <ArrowRight className="size-4" />
                </Button>
              </>
            ) : null}
            <Link
              href={ROUTES.explore}
              className="text-sm font-semibold text-iris hover:underline pl-2"
            >
              Browse rated products
            </Link>
          </div>
        </div>

        {list.length === 0 ? (
          <Card className="p-8 items-center text-center gap-2">
            <MessageSquare
              size={24}
              strokeWidth={1.75}
              className="text-slate"
              aria-hidden="true"
            />
            <p className="text-sm font-semibold text-midnight">
              No verified buyer reviews yet
            </p>
            <p className="text-xs text-slate max-w-md">
              Customer reviews appear here automatically once verified buyers rate their purchases.
            </p>
          </Card>
        ) : (
          <div className="overflow-hidden">
            <motion.div
              animate={{ x: `-${page * 344}px` }}
              transition={{ type: "spring", stiffness: 220, damping: 24 }}
              className="flex gap-4"
            >
              {list.map((review) => (
                <Card
                  key={review._id}
                  className="w-[328px] shrink-0 p-5 justify-between gap-4"
                >
                  <div className="flex flex-col gap-3">
                    <StarRating value={review.rating} size={15} />
                    <p className="text-sm text-midnight leading-relaxed line-clamp-3">
                      &ldquo;{review.comment}&rdquo;
                    </p>
                  </div>

                  <div className="pt-3 border-t border-fog flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-midnight truncate">
                      {review.buyerName}
                    </span>
                    <span className="text-slate truncate max-w-[150px]">
                      {review.productTitle}
                    </span>
                  </div>
                </Card>
              ))}
            </motion.div>
          </div>
        )}
      </section>

      {/* How It Works */}
      <section
        aria-label="How PixelMart works"
        className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 py-10 flex flex-col gap-6"
      >
        <div className="flex flex-col gap-1">
          <span className="font-heading text-eyebrow uppercase text-slate">
            How It Works
          </span>
          <h2 className="font-heading text-h2 text-midnight">
            From search to shipping in minutes
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {STEPS.map((item, idx) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.35, delay: idx * 0.08 }}
              >
                <Card className="p-6 gap-4 h-full">
                  <div className="flex items-center justify-between">
                    <span
                      className={`w-11 h-11 rounded-input ${item.tint} text-midnight inline-flex items-center justify-center`}
                    >
                      <Icon size={20} strokeWidth={1.75} aria-hidden="true" />
                    </span>
                    <span className="font-heading text-sm font-bold text-slate tabular-nums">
                      {item.step}
                    </span>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <h3 className="font-heading text-h4 text-midnight">
                      {item.title}
                    </h3>
                    <p className="text-sm text-slate leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </Card>
              </motion.div>
            );
          })}
        </div>
      </section>
    </div>
  );
}