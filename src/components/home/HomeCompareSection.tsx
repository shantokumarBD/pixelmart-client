"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
} from "motion/react";
import {
  ArrowRight,
  Award,
  CreditCard,
  Layers,
  ShieldCheck,
  Star,
} from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { ROUTES } from "@/constants/domain";
import { useDesktopMotion } from "@/hooks/useDesktopMotion";
import type { PublicProduct } from "@/lib/api/catalog";
import { formatFileSize, formatPaisa } from "@/lib/format";
import { SPRING_SNAPPY } from "@/lib/motion";

const COMPARE_STEPS = [
  {
    id: 0,
    num: "01",
    title: "Price & Savings",
    badge: "Active",
    description: "Compare BDT bundle pricing and instant creator discounts.",
  },
  {
    id: 1,
    num: "02",
    title: "Format & Specs",
    badge: "Specs",
    description: "Check native file types and download package sizes.",
  },
  {
    id: 2,
    num: "03",
    title: "Verified Rating",
    badge: "Winner",
    description: "See verified buyer scores and the top-value pick at a glance.",
  },
] as const;

function pickBestValueIndex(a: PublicProduct, b: PublicProduct): 0 | 1 {
  if (a.averageRating !== b.averageRating) {
    return a.averageRating >= b.averageRating ? 0 : 1;
  }
  const priceA = a.discountPrice ?? a.price;
  const priceB = b.discountPrice ?? b.price;
  return priceA <= priceB ? 0 : 1;
}

export function HomeCompareSection({
  products,
}: {
  products: PublicProduct[];
}) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const canUseDesktopMotion = useDesktopMotion();
  const prefersReducedMotion = useReducedMotion();
  const [activeStep, setActiveStep] = useState<0 | 1 | 2>(0);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: canUseDesktopMotion
      ? ["start start", "end end"]
      : ["start 75%", "end 35%"],
  });

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    if (prefersReducedMotion) return;
    if (latest < 0.36) {
      setActiveStep(0);
    } else if (latest < 0.72) {
      setActiveStep(1);
    } else {
      setActiveStep(2);
    }
  });

  if (products.length < 2) {
    return null;
  }

  const pair = [products[0], products[1]] as const;
  const winnerIndex = pickBestValueIndex(pair[0], pair[1]);
  const compareHref = `${ROUTES.compare}?ids=${encodeURIComponent(
    `${pair[0]._id},${pair[1]._id}`
  )}`;

  return (
    <section
      ref={sectionRef}
      aria-label="Compare before you buy"
      className="relative w-full max-w-[1200px] mx-auto px-4 sm:px-6 py-10 lg:min-h-[200vh]"
    >
      <div className="lg:sticky lg:top-20">
        <div className="bg-snow border border-fog rounded-card p-4 sm:p-10 shadow-sm">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            {/* Left Scroll Progress Rail */}
            <div className="lg:col-span-5 flex flex-col gap-6">
              <div className="flex flex-col gap-2">
                <div className="inline-flex items-center gap-2.5">
                  <span className="w-2 h-2 bg-volt shrink-0" aria-hidden="true" />
                  <span className="font-heading text-eyebrow uppercase text-midnight">
                    Side-by-side matrix
                  </span>
                </div>
                <h2 className="font-heading text-h2 text-midnight">
                  Compare before you buy
                </h2>
                <p className="font-body text-body-sm sm:text-body text-slate">
                  Inspect pricing, bundle specs, and verified buyer scores before checkout.
                </p>
              </div>

              <div className="relative pl-7 flex flex-col gap-3">
                {/* Vertical Progress Track */}
                <div
                  aria-hidden="true"
                  className="absolute left-2 top-3 bottom-3 w-1 rounded-full bg-fog overflow-hidden"
                >
                  {!prefersReducedMotion ? (
                    <motion.div
                      style={{ scaleY: scrollYProgress, originY: 0 }}
                      className="w-full h-full rounded-full bg-volt"
                    />
                  ) : (
                    <div
                      className="w-full rounded-full bg-volt transition-all duration-standard"
                      style={{ height: `${((activeStep + 1) / 3) * 100}%` }}
                    />
                  )}
                </div>

                {COMPARE_STEPS.map((step) => {
                  const isActive = activeStep === step.id;
                  const isCompleted = activeStep > step.id;
                  const isSpecHighlight = isActive && step.id === 1;

                  return (
                    <button
                      key={step.id}
                      type="button"
                      onClick={() => setActiveStep(step.id)}
                      className={`relative text-left rounded-input px-4 py-3.5 border transition-colors duration-micro cursor-pointer ${
                        isSpecHighlight
                          ? "border-iris/40 bg-lilac/45"
                          : isActive
                          ? "border-volt bg-volt/20"
                          : "border-fog bg-chalk/60 hover:bg-chalk"
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`absolute -left-[25px] top-1/2 -translate-y-1/2 w-3.5 h-3.5 rounded-full border-2 transition-colors ${
                          isActive || isCompleted
                            ? "bg-volt border-midnight"
                            : "bg-snow border-fog"
                        }`}
                      />

                      <div className="flex items-center justify-between gap-2">
                        <span className="font-heading text-h4 text-midnight">
                          {step.num} {step.title}
                        </span>
                        {isActive ? (
                          <motion.span
                            layoutId="compare-step-pill"
                            transition={SPRING_SNAPPY}
                            className={`inline-flex items-center h-6 px-2.5 rounded-full font-label text-label-sm shrink-0 ${
                              isSpecHighlight
                                ? "bg-lilac text-midnight border border-iris/30"
                                : "bg-volt text-on-volt"
                            }`}
                          >
                            {step.badge}
                          </motion.span>
                        ) : null}
                      </div>
                      <p className="font-body text-body-sm text-slate mt-1">
                        {step.description}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right Animated Comparison Matrix */}
            <div className="lg:col-span-7 flex flex-col gap-5 bg-chalk border border-fog rounded-card p-3.5 sm:p-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {pair.map((product, index) => {
                  const isWinner = activeStep === 2 && index === winnerIndex;

                  return (
                    <Link
                      key={product._id}
                      href={ROUTES.productDetails(product.slug)}
                      className={`relative bg-snow rounded-card p-4 flex items-center gap-3.5 transition-all duration-standard ${
                        isWinner
                          ? "border-2 border-volt shadow-[0_6px_20px_-8px_rgba(11,18,32,0.14)]"
                          : "border border-fog hover:border-midnight/30"
                      }`}
                    >
                      <AnimatePresence>
                        {isWinner ? (
                          <motion.span
                            initial={{ opacity: 0, scale: 0.8, y: 4 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.8 }}
                            transition={SPRING_SNAPPY}
                            className="absolute -top-3 right-4 inline-flex items-center gap-1 h-6 px-3 rounded-full bg-volt text-on-volt font-label text-label-sm shadow-sm"
                          >
                            <Award size={13} strokeWidth={2} aria-hidden="true" />
                            <span>Best Value</span>
                          </motion.span>
                        ) : null}
                      </AnimatePresence>

                      <div className="relative w-14 h-14 rounded-thumb bg-lilac border border-fog shrink-0 overflow-hidden">
                        <Image
                          src={product.thumbnailUrl}
                          alt={product.title}
                          fill
                          sizes="56px"
                          className="object-cover"
                        />
                      </div>

                      <div className="min-w-0 flex flex-col gap-0.5">
                        <h3 className="font-heading text-h4 text-midnight truncate">
                          {product.title}
                        </h3>
                        <div className="flex items-center gap-2">
                          <span className="inline-flex items-center h-5 px-2 rounded-full bg-lilac text-midnight font-label text-[11px]">
                            .{product.fileType}
                          </span>
                          <span className="inline-flex items-center gap-0.5 font-label text-label-sm text-midnight tabular-nums">
                            <Star
                              size={13}
                              strokeWidth={1.75}
                              className="text-amber fill-amber"
                              aria-hidden="true"
                            />
                            {product.averageRating > 0
                              ? product.averageRating.toFixed(1)
                              : "New"}
                          </span>
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>

              {/* Spec Rows */}
              <div className="flex flex-col gap-3">
                {/* Row 01: Price */}
                <div
                  className={`grid grid-cols-1 sm:grid-cols-12 items-center gap-2 sm:gap-3 rounded-input px-4 py-3.5 border transition-colors duration-micro ${
                    activeStep === 0
                      ? "border-volt bg-volt/20"
                      : "border-fog bg-snow"
                  }`}
                >
                  <div className="sm:col-span-4 flex items-center gap-2">
                    <CreditCard size={17} strokeWidth={1.75} className="text-midnight shrink-0" aria-hidden="true" />
                    <span className="font-label text-label-sm text-midnight">
                      Price &amp; Savings
                    </span>
                  </div>
                  {pair.map((product) => {
                    const effective = product.discountPrice ?? product.price;
                    const savings = Math.max(0, product.price - effective);
                    return (
                      <div
                        key={`price-${product._id}`}
                        className="sm:col-span-4 flex flex-wrap items-center gap-2 tabular-nums"
                      >
                        <span className="font-price text-price-md text-midnight font-extrabold">
                          {formatPaisa(effective)}
                        </span>
                        {savings > 0 ? (
                          <span className="inline-flex items-center h-5 px-2 rounded-full bg-mint text-midnight font-label text-[11px] shrink-0 whitespace-nowrap">
                            Save {formatPaisa(savings)}
                          </span>
                        ) : null}
                      </div>
                    );
                  })}
                </div>

                {/* Row 02: Format & Specs */}
                <div
                  className={`grid grid-cols-1 sm:grid-cols-12 items-center gap-2 sm:gap-3 rounded-input px-4 py-3.5 border transition-colors duration-micro ${
                    activeStep === 1
                      ? "border-iris/40 bg-lilac/45"
                      : "border-fog bg-snow"
                  }`}
                >
                  <div className="sm:col-span-4 flex items-center gap-2">
                    <Layers size={17} strokeWidth={1.75} className="text-midnight shrink-0" aria-hidden="true" />
                    <span className="font-label text-label-sm text-midnight">
                      Format &amp; Specs
                    </span>
                  </div>
                  {pair.map((product) => (
                    <div
                      key={`specs-${product._id}`}
                      className="sm:col-span-4 flex flex-wrap items-center gap-1.5"
                    >
                      <span className="inline-flex items-center h-6 px-2.5 rounded-full bg-lilac text-midnight font-label text-label-sm">
                        .{product.fileType}
                      </span>
                      <span className="inline-flex items-center h-6 px-2.5 rounded-full bg-chalk border border-fog text-midnight font-caption text-caption tabular-nums">
                        {formatFileSize(product.fileSizeBytes)}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Row 03: Rating */}
                <div
                  className={`grid grid-cols-1 sm:grid-cols-12 items-center gap-2 sm:gap-3 rounded-input px-4 py-3.5 border transition-colors duration-micro ${
                    activeStep === 2
                      ? "border-volt bg-volt/20"
                      : "border-fog bg-snow"
                  }`}
                >
                  <div className="sm:col-span-4 flex items-center gap-2">
                    <ShieldCheck size={17} strokeWidth={1.75} className="text-midnight shrink-0" aria-hidden="true" />
                    <span className="font-label text-label-sm text-midnight">
                      Verified Rating
                    </span>
                  </div>
                  {pair.map((product) => (
                    <div
                      key={`rating-${product._id}`}
                      className="sm:col-span-4 flex flex-wrap items-center gap-2 tabular-nums"
                    >
                      <span className="inline-flex items-center gap-1 font-label text-label-md text-midnight">
                        <Star
                          size={15}
                          strokeWidth={1.75}
                          className="text-amber fill-amber"
                          aria-hidden="true"
                        />
                        {product.averageRating > 0
                          ? product.averageRating.toFixed(1)
                          : "New"}
                      </span>
                      <span className="font-caption text-caption text-slate">
                        ({product.reviewCount} reviews)
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <span className="font-caption text-caption text-slate">
                  Live data from approved marketplace bundles
                </span>
                <Link
                  href={compareHref}
                  className={buttonVariants({
                    variant: "secondary",
                    size: "default",
                  })}
                >
                  <span>Open full compare</span>
                  <ArrowRight size={17} strokeWidth={1.75} aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}