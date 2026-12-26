"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  CreditCard,
  Download,
  Search,
  Star,
} from "lucide-react";

import { StickyStack } from "@/components/motion/StickyStack";
import { VelocityMarquee } from "@/components/motion/VelocityMarquee";
import { buttonVariants } from "@/components/ui/button";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { HomeReview } from "@/validations/review";

interface ReviewsAndStepsSectionProps {
  reviews: HomeReview[];
}

const AVATAR_TONES = [
  "bg-lilac text-midnight",
  "bg-mint text-midnight",
  "bg-volt text-on-volt",
  "bg-peach text-midnight",
  "bg-sky text-midnight",
] as const;

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "PM";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function ReviewStars({ rating, size = 14 }: { rating: number; size?: number }) {
  return (
    <div
      className="flex items-center gap-0.5 shrink-0"
      aria-label={`${rating} out of 5 stars`}
    >
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          style={{ width: size, height: size }}
          className={
            star <= rating ? "fill-amber text-amber" : "text-fog fill-fog"
          }
          strokeWidth={1.75}
          aria-hidden="true"
        />
      ))}
    </div>
  );
}

interface ReviewCardProps {
  review: HomeReview;
  toneIndex: number;
  isHovered?: boolean;
  isDimmed?: boolean;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
  compact?: boolean;
}

function ReviewCard({
  review,
  toneIndex,
  isHovered = false,
  isDimmed = false,
  onMouseEnter,
  onMouseLeave,
  compact = false,
}: ReviewCardProps) {
  return (
    <article
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      className={cn(
        "bg-snow rounded-card flex flex-col justify-between gap-3.5 transition-all duration-standard",
        compact ? "p-4 w-full" : "p-5 w-[330px] shrink-0",
        isHovered
          ? "border-2 border-volt scale-[1.03] shadow-[0_18px_36px_-12px_rgba(11,18,32,0.16)] opacity-100 z-10"
          : isDimmed
            ? "border border-fog opacity-60 shadow-none"
            : "border border-fog shadow-[0_1px_2px_rgba(11,18,32,0.06)] opacity-100"
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div
            className={cn(
              "w-9 h-9 rounded-pill flex items-center justify-center font-label text-label-sm shrink-0 border border-fog",
              AVATAR_TONES[toneIndex % AVATAR_TONES.length]
            )}
            aria-hidden="true"
          >
            {getInitials(review.buyerName)}
          </div>
          <div className="min-w-0">
            <p className="font-label text-label-sm text-midnight truncate">
              {review.buyerName}
            </p>
            <p className="font-caption text-caption text-slate truncate">
              {formatDate(review.createdAt)}
            </p>
          </div>
        </div>
        <ReviewStars rating={review.rating} size={compact ? 12 : 14} />
      </div>

      <p className="font-body-sm text-body-sm text-midnight line-clamp-3">
        &ldquo;{review.comment}&rdquo;
      </p>

      <span
        className={cn(
          "inline-flex items-center self-start h-6 px-2.5 rounded-pill font-caption text-caption text-midnight max-w-full truncate transition-colors",
          isHovered
            ? "bg-volt/25 border border-volt font-medium"
            : "bg-chalk border border-fog"
        )}
      >
        Reviewed: {review.productTitle}
      </span>
    </article>
  );
}

export function ReviewsAndStepsSection({ reviews }: ReviewsAndStepsSectionProps) {
  const [hoveredTopId, setHoveredTopId] = useState<string | null>(null);
  const [hoveredBottomId, setHoveredBottomId] = useState<string | null>(null);

  const totalReviews = reviews.length;
  const averageRating =
    totalReviews > 0
      ? (reviews.reduce((sum, r) => sum + r.rating, 0) / totalReviews).toFixed(1)
      : "0.0";

  const fiveStarPct =
    totalReviews > 0
      ? Math.round(
          (reviews.filter((r) => r.rating === 5).length / totalReviews) * 100
        )
      : 0;
  const fourStarPct =
    totalReviews > 0
      ? Math.round(
          (reviews.filter((r) => r.rating === 4).length / totalReviews) * 100
        )
      : 0;
  const threeOrLessPct =
    totalReviews > 0
      ? Math.round(
          (reviews.filter((r) => r.rating <= 3).length / totalReviews) * 100
        )
      : 0;

  const midPoint = Math.ceil(reviews.length / 2);
  const topRowReviews = reviews.slice(0, midPoint);
  const bottomRowReviews =
    reviews.slice(midPoint).length > 0 ? reviews.slice(midPoint) : reviews;

  const howItWorksItems = [
    {
      id: "step-search",
      content: (
        <div className="bg-lilac border border-midnight/10 rounded-card p-5 sm:p-10 min-h-[280px] sm:min-h-[340px] shadow-[0_18px_40px_-16px_rgba(11,18,32,0.16)] grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-7 flex flex-col gap-3">
            <span className="font-display font-bold text-5xl sm:text-6xl text-midnight/25 leading-none tabular-nums">
              01
            </span>
            <h3 className="font-h2 text-2xl sm:text-h2 text-midnight">
              Discover exact-fit assets
            </h3>
            <p className="font-body text-body text-midnight/80 max-w-lg">
              Filter by file format, verified rating, price in BDT, or let PixelMart
              AI narrow down starter kits and UI packs in seconds.
            </p>
          </div>
          <div className="lg:col-span-5 bg-snow/90 border border-fog rounded-card p-4 sm:p-5 flex flex-col gap-3 shadow-sm">
            <div className="flex items-center gap-2.5 px-3.5 h-10 rounded-input bg-chalk border border-fog">
              <Search className="h-4 w-4 text-slate shrink-0" strokeWidth={1.75} />
              <span className="font-body-sm text-body-sm text-slate truncate">
                Filter by FIG, ZIP, PSD, HTML...
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              {["FIG", "ZIP", "HTML", "MP4", "PDF"].map((chip) => (
                <span
                  key={chip}
                  className="inline-flex items-center h-7 px-3 rounded-pill bg-chalk border border-fog font-label text-label-sm text-midnight"
                >
                  {chip}
                </span>
              ))}
            </div>
          </div>
        </div>
      ),
    },
    {
      id: "step-checkout",
      content: (
        <div className="bg-mint border border-midnight/10 rounded-card p-5 sm:p-10 min-h-[280px] sm:min-h-[340px] shadow-[0_18px_40px_-16px_rgba(11,18,32,0.16)] grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-7 flex flex-col gap-3">
            <span className="font-display font-bold text-5xl sm:text-6xl text-midnight/25 leading-none tabular-nums">
              02
            </span>
            <h3 className="font-h2 text-2xl sm:text-h2 text-midnight">
              Pay transparently in BDT
            </h3>
            <p className="font-body text-body text-midnight/80 max-w-lg">
              Checkout securely with Stripe, apply promo coupons upfront, and get a
              printable payment receipt with zero currency surprises.
            </p>
          </div>
          <div className="lg:col-span-5 bg-snow/90 border border-fog rounded-card p-4 sm:p-5 flex flex-col gap-3 shadow-sm">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2 font-label text-label-sm text-midnight">
                <CreditCard className="h-4 w-4 text-success shrink-0" strokeWidth={1.75} />
                Verified Checkout
              </span>
              <span className="inline-flex items-center h-6 px-2.5 rounded-pill bg-success-tint text-success font-label text-label-sm shrink-0">
                BDT Native
              </span>
            </div>
            <div className="h-px bg-fog" />
            <div className="flex items-center gap-2 text-body-sm text-slate">
              <CheckCircle2 className="h-4 w-4 text-success shrink-0" strokeWidth={1.75} />
              <span>Coupon codes validated server-side before charge</span>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: "step-download",
      content: (
        <div className="bg-volt border border-midnight/15 rounded-card p-5 sm:p-10 min-h-[280px] sm:min-h-[340px] shadow-[0_18px_40px_-16px_rgba(11,18,32,0.16)] grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-7 flex flex-col gap-4">
            <span className="font-display font-bold text-5xl sm:text-6xl text-midnight/25 leading-none tabular-nums">
              03
            </span>
            <h3 className="font-h2 text-2xl sm:text-h2 text-midnight">
              Download &amp; ship in minutes
            </h3>
            <p className="font-body text-body text-midnight/85 max-w-lg">
              Access signed downloads anytime from your library, receive seller
              version updates, and publish verified buyer reviews.
            </p>
            <div>
              <Link
                href="/explore-products"
                className={cn(
                  buttonVariants({ variant: "secondary" }),
                  "rounded-pill h-11 px-6 bg-midnight text-snow hover:bg-midnight/90 font-semibold text-sm inline-flex items-center gap-2"
                )}
              >
                <span>Start exploring</span>
                <ArrowRight className="h-4 w-4 text-volt" strokeWidth={1.75} />
              </Link>
            </div>
          </div>
          <div className="lg:col-span-5 bg-snow/95 border border-midnight/10 rounded-card p-4 sm:p-5 flex flex-col gap-3 shadow-sm">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2 font-label text-label-sm text-midnight">
                <Download className="h-4 w-4 text-midnight shrink-0" strokeWidth={1.75} />
                Instant Library Access
              </span>
              <span className="inline-flex items-center h-6 px-2.5 rounded-pill bg-lilac text-midnight font-label text-label-sm shrink-0">
                v1.0+ Updates
              </span>
            </div>
            <div className="h-px bg-fog" />
            <p className="font-body-sm text-body-sm text-slate">
              Signed download links stay available inside your buyer dashboard
              whenever creators push new releases.
            </p>
          </div>
        </div>
      ),
    },
  ];

  return (
    <>
      {/* H8: Trusted by makers & teams */}
      <section
        aria-labelledby="home-reviews-heading"
        className="py-12 md:py-16 px-4 sm:px-6 lg:px-8"
      >
        <div className="mx-auto max-w-[1280px] bg-chalk border border-fog rounded-card py-10 md:py-12 flex flex-col gap-8">
          <div className="px-4 sm:px-10 flex flex-wrap items-end justify-between gap-6">
            <div className="flex flex-col gap-2 max-w-md">
              <div className="inline-flex items-center gap-2.5">
                <span className="w-2 h-2 bg-volt shrink-0" aria-hidden="true" />
                <span className="font-eyebrow text-eyebrow uppercase text-midnight">
                  Reviews
                </span>
              </div>
              <h2
                id="home-reviews-heading"
                className="font-h2 text-2xl sm:text-h2 text-midnight"
              >
                Trusted by makers &amp; teams
              </h2>
            </div>

            {totalReviews > 0 ? (
              <div className="w-full sm:w-auto bg-snow border border-fog rounded-card px-4 sm:px-5 py-4 shadow-[0_1px_2px_rgba(11,18,32,0.06)] flex flex-wrap sm:flex-nowrap items-center justify-between sm:justify-start gap-4 sm:gap-6">
                <div className="flex items-center gap-3.5 sm:pr-6 sm:border-r sm:border-fog">
                  <span className="font-display font-bold text-[32px] sm:text-[36px] leading-none tabular-nums text-midnight">
                    {averageRating}
                  </span>
                  <div className="flex flex-col gap-1">
                    <ReviewStars
                      rating={Math.round(Number(averageRating))}
                      size={15}
                    />
                    <span className="font-caption text-caption text-slate tabular-nums">
                      {totalReviews} verified{" "}
                      {totalReviews === 1 ? "review" : "reviews"}
                    </span>
                  </div>
                </div>

                <div className="flex flex-col gap-1.5 w-full sm:w-44">
                  {[
                    { label: "5★", pct: fiveStarPct, barClass: "bg-volt" },
                    { label: "4★", pct: fourStarPct, barClass: "bg-midnight" },
                    { label: "≤3★", pct: threeOrLessPct, barClass: "bg-slate" },
                  ].map((row) => (
                    <div
                      key={row.label}
                      className="flex items-center gap-2 font-caption text-caption tabular-nums"
                    >
                      <span className="w-7 text-midnight font-medium shrink-0">
                        {row.label}
                      </span>
                      <div className="flex-1 h-1.5 rounded-pill bg-chalk overflow-hidden">
                        <div
                          className={`h-full rounded-pill ${row.barClass}`}
                          style={{ width: `${row.pct}%` }}
                        />
                      </div>
                      <span className="w-8 text-right text-slate shrink-0">
                        {row.pct}%
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}
          </div>

          {totalReviews === 0 ? (
            <div className="px-4 sm:px-10">
              <div className="bg-snow border border-fog rounded-card p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <h3 className="font-h4 text-h4 text-midnight">
                    Verified buyer reviews appear here soon
                  </h3>
                  <p className="mt-1 font-body-sm text-body-sm text-slate">
                    Reviews on PixelMart come strictly from buyers who completed a
                    purchase.
                  </p>
                </div>
                <Link
                  href="/explore-products"
                  className={cn(
                    buttonVariants({ variant: "outline" }),
                    "rounded-pill shrink-0"
                  )}
                >
                  Explore catalog
                </Link>
              </div>
            </div>
          ) : totalReviews < 6 ? (
            /* Frame 3: Fallback (< 6 reviews static grid) */
            <div className="px-4 sm:px-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {reviews.map((review, index) => (
                <ReviewCard
                  key={review._id}
                  review={review}
                  toneIndex={index}
                  compact={true}
                />
              ))}
            </div>
          ) : (
            <>
              {/* Desktop: Frame 1 & 2 opposite-moving marquee rows */}
              <div className="hidden lg:flex flex-col gap-5">
                <VelocityMarquee
                  direction="left"
                  durationSeconds={36}
                  pauseOnHover={true}
                  edgeFade={false}
                  trackClassName="gap-5 py-2"
                >
                  {topRowReviews.map((review, index) => (
                    <ReviewCard
                      key={`top-${review._id}`}
                      review={review}
                      toneIndex={index}
                      isHovered={hoveredTopId === review._id}
                      isDimmed={
                        hoveredTopId !== null && hoveredTopId !== review._id
                      }
                      onMouseEnter={() => setHoveredTopId(review._id)}
                      onMouseLeave={() => setHoveredTopId(null)}
                    />
                  ))}
                </VelocityMarquee>

                <VelocityMarquee
                  direction="right"
                  durationSeconds={40}
                  pauseOnHover={true}
                  edgeFade={false}
                  trackClassName="gap-5 py-2"
                >
                  {bottomRowReviews.map((review, index) => (
                    <ReviewCard
                      key={`bot-${review._id}`}
                      review={review}
                      toneIndex={index + midPoint}
                      isHovered={hoveredBottomId === review._id}
                      isDimmed={
                        hoveredBottomId !== null &&
                        hoveredBottomId !== review._id
                      }
                      onMouseEnter={() => setHoveredBottomId(review._id)}
                      onMouseLeave={() => setHoveredBottomId(null)}
                    />
                  ))}
                </VelocityMarquee>
              </div>

              {/* Mobile: Frame 4 stacked cards */}
              <div className="lg:hidden px-4 sm:px-10 flex flex-col gap-3">
                {reviews.slice(0, 4).map((review, index) => (
                  <ReviewCard
                    key={`mob-${review._id}`}
                    review={review}
                    toneIndex={index}
                    compact={true}
                  />
                ))}
              </div>
            </>
          )}
        </div>
      </section>

      {/* H3: From search to shipping in minutes (StickyStack) */}
      <section
        aria-labelledby="how-it-works-heading"
        className="py-12 md:py-16 px-4 sm:px-6 lg:px-8"
      >
        <div className="mx-auto max-w-[1000px] flex flex-col gap-8">
          <div className="flex flex-col gap-2 text-center items-center">
            <div className="inline-flex items-center gap-2.5">
              <span className="w-2 h-2 bg-volt shrink-0" aria-hidden="true" />
              <span className="font-eyebrow text-eyebrow uppercase text-midnight">
                How It Works
              </span>
            </div>
            <h2
              id="how-it-works-heading"
              className="font-h2 text-2xl sm:text-h2 text-midnight"
            >
              From search to shipping in minutes
            </h2>
          </div>

          <StickyStack items={howItWorksItems} />
        </div>
      </section>
    </>
  );
}