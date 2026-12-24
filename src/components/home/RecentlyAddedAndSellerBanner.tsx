"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Store, TrendingUp } from "lucide-react";
import {
  useMotionValueEvent,
  useReducedMotion,
  useSpring,
} from "motion/react";

import { MagneticButton } from "@/components/motion/MagneticButton";
import { ProductCard } from "@/components/products/ProductCard";
import { buttonVariants } from "@/components/ui/button";
import { ROUTES } from "@/constants/domain";
import type { PublicProduct } from "@/lib/api/catalog";
import { cn } from "@/lib/utils";

function formatBdtInteger(amount: number): string {
  return `৳${Math.round(amount).toLocaleString("en-US")}`;
}

function AnimatedBdtAmount({ value }: { value: number }) {
  const shouldReduceMotion = useReducedMotion();
  const spring = useSpring(value, { stiffness: 130, damping: 22 });
  const [displayValue, setDisplayValue] = useState(value);

  useEffect(() => {
    spring.set(value);
  }, [spring, value]);

  useMotionValueEvent(spring, "change", (latest) => {
    setDisplayValue(Math.round(latest));
  });

  return <>{formatBdtInteger(shouldReduceMotion ? value : displayValue)}</>;
}

export function RecentlyAddedAndSellerBanner({
  recentProducts,
}: {
  recentProducts: PublicProduct[];
}) {
  const [assetPriceBdt, setAssetPriceBdt] = useState<number>(1200);
  const [monthlySales, setMonthlySales] = useState<number>(40);

  const grossRevenue = assetPriceBdt * monthlySales;
  const creatorPayout = Math.round(grossRevenue * 0.9);
  const platformFee = grossRevenue - creatorPayout;
  const isHighTier = creatorPayout >= 200000;

  return (
    <div className="w-full flex flex-col">
      {/* Recently Added */}
      {recentProducts.length > 0 ? (
        <section
          aria-label="Recently added products"
          className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 py-10 flex flex-col gap-6"
        >
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div className="flex flex-col gap-1">
              <div className="inline-flex items-center gap-2">
                <span className="w-2 h-2 bg-volt shrink-0" aria-hidden="true" />
                <span className="font-eyebrow text-eyebrow uppercase text-midnight">
                  Fresh Releases
                </span>
              </div>
              <h2 className="font-h2 text-2xl sm:text-h2 text-midnight">
                Recently added
              </h2>
            </div>

            <Link
              href={`${ROUTES.explore}?sort=recent`}
              className="font-label text-label-md text-iris hover:underline inline-flex items-center gap-1"
            >
              <span>See newest</span>
              <ArrowRight size={15} strokeWidth={1.75} aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {recentProducts.slice(0, 6).map((product, index) => (
              <ProductCard
                key={product._id}
                product={product}
                staggerIndex={index}
              />
            ))}
          </div>
        </section>
      ) : null}

      {/* H9: Become a Seller Banner + Earnings Calculator */}
      <section
        aria-label="Become a creator on PixelMart"
        className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 pt-4 pb-16"
      >
        <div className="bg-midnight text-snow rounded-[28px] sm:rounded-[32px] p-6 sm:p-10 lg:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left column: Value prop + CTA */}
          <div className="lg:col-span-5 flex flex-col gap-5 sm:gap-6">
            <div className="inline-flex items-center gap-2.5">
              <span className="w-2 h-2 bg-volt shrink-0" aria-hidden="true" />
              <span className="inline-flex items-center gap-1.5 font-eyebrow text-eyebrow uppercase text-volt ">
                <Store size={14} strokeWidth={1.75} aria-hidden="true" />
                <span>Become a Seller</span>
              </span>
            </div>

            <div className="flex flex-col gap-2">
              <span className="font-display font-bold text-volt leading-none tabular-nums text-5xl sm:text-[64px] tracking-tight">
                90%
              </span>
              <h2 className="font-h1 text-3xl sm:text-h1 text-snow">
                Keep 90% of every sale
              </h2>
            </div>

            <ul className="flex flex-col gap-3">
              {[
                "Transparent BDT payouts tracked live inside your creator dashboard",
                "Zero monthly hosting or listing fees—publish in minutes",
                "Versioned uploads, automated invoices, and buyer release notes",
              ].map((benefit) => (
                <li
                  key={benefit}
                  className="flex items-start gap-3 font-body-sm sm:font-body text-sm sm:text-body text-fog"
                >
                  <CheckCircle2
                    size={18}
                    strokeWidth={1.75}
                    className="text-volt mt-0.5 shrink-0"
                    aria-hidden="true"
                  />
                  <span>{benefit}</span>
                </li>
              ))}
            </ul>

            <div className="pt-1">
              <MagneticButton maxPullPx={6} className="inline-block">
                <Link
                  href={ROUTES.becomeSeller}
                  className={cn(
                    buttonVariants({ variant: "default", size: "lg" }),
                    "rounded-pill h-12 px-7 bg-volt text-on-volt hover:bg-volt/90 font-label text-label-lg inline-flex items-center gap-2"
                  )}
                >
                  <span className="text-black/80">Become a Seller</span>
                  <ArrowRight className="text-black/80" size={18} strokeWidth={2} aria-hidden="true" />
                </Link>
              </MagneticButton>
            </div>
          </div>

          {/* Right column: Interactive 90/10 Earnings Calculator */}
          <div className="lg:col-span-7">
            <div
              className={cn(
                "bg-snow/5 rounded-card p-5 sm:p-6 flex flex-col gap-5 border transition-all duration-standard",
                isHighTier
                  ? "border-volt/60 shadow-[0_0_32px_-8px_rgba(200,242,61,0.22)]"
                  : "border-slate/40"
              )}
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
                {/* Asset Price Slider */}
                <div
                  className={cn(
                    "flex flex-col gap-3 rounded-card p-4 border transition-colors",
                    isHighTier
                      ? "bg-midnight/80 border-volt/50"
                      : "bg-midnight/60 border-slate/30"
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor="calc-asset-price"
                      className="font-label text-label-sm text-fog"
                    >
                      Asset price (BDT)
                    </label>
                    <span className="font-caption text-caption text-fog/80">
                      {isHighTier ? "High tier" : "৳100 – ৳5,000"}
                    </span>
                  </div>
                  <div
                    className={cn(
                      "font-display font-bold leading-none tabular-nums text-3xl sm:text-[36px] tracking-tight transition-colors",
                      isHighTier ? "text-volt" : "text-snow"
                    )}
                  >
                    {formatBdtInteger(assetPriceBdt)}
                  </div>
                  <input
                    id="calc-asset-price"
                    type="range"
                    min={100}
                    max={5000}
                    step={50}
                    value={assetPriceBdt}
                    onChange={(e) => setAssetPriceBdt(Number(e.target.value))}
                    className="w-full accent-volt cursor-pointer"
                  />
                  <div className="flex items-center justify-between font-caption text-caption text-fog/80 tabular-nums">
                    <span>৳100</span>
                    <span>৳2,500</span>
                    <span className={isHighTier ? "text-volt font-semibold" : ""}>
                      ৳5,000
                    </span>
                  </div>
                </div>

                {/* Monthly Sales Slider */}
                <div
                  className={cn(
                    "flex flex-col gap-3 rounded-card p-4 border transition-colors",
                    isHighTier
                      ? "bg-midnight/80 border-volt/50"
                      : "bg-midnight/60 border-slate/30"
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor="calc-monthly-sales"
                      className="font-label text-label-sm text-fog"
                    >
                      Monthly sales
                    </label>
                    <span className="font-caption text-caption text-fog/80">
                      1 – 100 units
                    </span>
                  </div>
                  <div
                    className={cn(
                      "font-display font-bold leading-none tabular-nums text-3xl sm:text-[36px] tracking-tight transition-colors",
                      isHighTier ? "text-volt" : "text-snow"
                    )}
                  >
                    {monthlySales}
                  </div>
                  <input
                    id="calc-monthly-sales"
                    type="range"
                    min={1}
                    max={100}
                    step={1}
                    value={monthlySales}
                    onChange={(e) => setMonthlySales(Number(e.target.value))}
                    className="w-full accent-volt cursor-pointer"
                  />
                  <div className="flex items-center justify-between font-caption text-caption text-fog/80 tabular-nums">
                    <span>1</span>
                    <span>50</span>
                    <span className={isHighTier ? "text-volt font-semibold" : ""}>
                      100
                    </span>
                  </div>
                </div>
              </div>

              {/* Result + 90 / 10 Split */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-stretch">
                <div
                  className={cn(
                    "md:col-span-6 rounded-card p-5 flex flex-col justify-between gap-2 transition-all duration-standard",
                    isHighTier
                      ? "bg-volt text-on-volt shadow-[0_12px_32px_-8px_rgba(200,242,61,0.35)]"
                      : "bg-snow text-midnight shadow-[0_12px_32px_-12px_rgba(11,18,32,0.14)]"
                  )}
                >
                  <span
                    className={cn(
                      "font-caption text-caption",
                      isHighTier ? "text-midnight font-semibold" : "text-slate"
                    )}
                  >
                    Estimated monthly payout
                  </span>
                  <div className="font-h3 text-xl sm:text-h3 text-midnight tabular-nums">
                    You earn <AnimatedBdtAmount value={creatorPayout} /> per month
                  </div>
                  <div
                    className={cn(
                      "inline-flex items-center gap-1.5 font-caption text-caption font-semibold tabular-nums",
                      isHighTier ? "text-midnight" : "text-volt-deep"
                    )}
                  >
                    <TrendingUp size={15} strokeWidth={1.75} aria-hidden="true" />
                    <span>From {formatBdtInteger(grossRevenue)} gross sales</span>
                  </div>
                </div>

                <div className="md:col-span-6 bg-midnight/60 border border-slate/30 rounded-card p-5 flex flex-col justify-between gap-3">
                  <div className="flex items-center justify-between">
                    <span className="font-label text-label-sm text-snow">
                      Revenue split
                    </span>
                    <span className="font-caption text-caption text-volt tabular-nums">
                      90 / 10
                    </span>
                  </div>

                  <div className="w-full h-4 rounded-pill bg-slate/30 overflow-hidden flex p-0.5 gap-1">
                    <div
                      className="h-full rounded-pill bg-volt"
                      style={{ width: "90%" }}
                    />
                    <div className="h-full rounded-pill bg-slate/60 flex-1" />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 font-caption text-caption tabular-nums">
                    <div className="flex items-center gap-1.5 text-snow">
                      <span
                        className="w-2.5 h-2.5 rounded-pill bg-volt shrink-0"
                        aria-hidden="true"
                      />
                      <span>
                        90% Creator (<AnimatedBdtAmount value={creatorPayout} />)
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 text-fog">
                      <span
                        className="w-2.5 h-2.5 rounded-pill bg-slate/60 shrink-0"
                        aria-hidden="true"
                      />
                      <span>
                        10% Fee ({formatBdtInteger(platformFee)})
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}