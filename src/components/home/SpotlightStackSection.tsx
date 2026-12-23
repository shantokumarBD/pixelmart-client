"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { motion } from "motion/react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Layers,
  Star,
} from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { ROUTES } from "@/constants/domain";
import type { PublicProduct } from "@/lib/api/catalog";
import { formatPaisa } from "@/lib/format";

export function SpotlightStackSection({
  products,
}: {
  products: PublicProduct[];
}) {
  const stackItems = products.slice(0, 4);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const total = stackItems.length;

  useEffect(() => {
    if (total <= 1 || isPaused) {
      return;
    }

    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % total);
    }, 4000);

    return () => window.clearInterval(timer);
  }, [isPaused, total]);

  if (total === 0) {
    return null;
  }

  function handleNext() {
    setActiveIndex((prev) => (prev + 1) % total);
  }

  function handlePrev() {
    setActiveIndex((prev) => (prev - 1 + total) % total);
  }

  return (
    <section
      aria-label="Interactive spotlight deck"
      className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 py-12"
    >
      <div
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        className="bg-snow border border-fog rounded-[28px] p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
      >
        <div className="lg:col-span-5 flex flex-col gap-4">
          <span className="inline-flex items-center gap-1.5 self-start h-7 px-3 rounded-full bg-lilac border border-fog text-xs font-semibold text-midnight">
            <Layers size={14} strokeWidth={1.75} aria-hidden="true" />
            <span>Curated Stack</span>
          </span>

          <h2 className="font-heading text-h2 text-midnight">
            Swipe through our featured deck
          </h2>

          <p className="text-sm text-slate leading-relaxed">
            Auto-cycles every 4 seconds—or drag the top card sideways and hover to pause while previewing live prices and ratings.
          </p>

          {total > 1 ? (
            <div className="flex items-center gap-3 pt-2">
              <Button
                type="button"
                variant="outline"
                size="icon-sm"
                aria-label="Previous card"
                onClick={handlePrev}
              >
                <ArrowLeft className="size-4" />
              </Button>
              <Button
                type="button"
                variant="outline"
                size="icon-sm"
                aria-label="Next card"
                onClick={handleNext}
              >
                <ArrowRight className="size-4" />
              </Button>
              <span className="text-xs font-bold text-slate tabular-nums pl-1">
                0{activeIndex + 1} / 0{total}
              </span>
            </div>
          ) : null}
        </div>

        <div className="lg:col-span-7 relative h-[360px] sm:h-[380px] flex items-center justify-center">
          {stackItems.map((product, index) => {
            const offset = (index - activeIndex + total) % total;
            const isFront = offset === 0;
            const isVisible = offset <= 2;

            const effectivePrice = product.discountPrice ?? product.price;

            return (
              <motion.div
                key={product._id}
                style={{
                  zIndex: total - offset,
                  pointerEvents: isFront ? "auto" : "none",
                }}
                initial={false}
                animate={{
                  scale: isVisible ? 1 - offset * 0.05 : 0.86,
                  y: isVisible ? offset * 16 : 36,
                  rotate: isFront ? 0 : offset * 2.5,
                  opacity: isVisible ? 1 - offset * 0.14 : 0,
                }}
                transition={{ type: "spring", stiffness: 260, damping: 24 }}
                drag={isFront && total > 1 ? "x" : false}
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.35}
                onDragEnd={(_event, info) => {
                  if (Math.abs(info.offset.x) > 65) {
                    handleNext();
                  }
                }}
                className="absolute w-full max-w-[420px] rounded-card border border-fog bg-chalk p-4 shadow-[0_18px_40px_-16px_rgba(11,18,32,0.18)] cursor-grab active:cursor-grabbing select-none"
              >
                <div className="relative w-full aspect-[16/10] rounded-thumb overflow-hidden border border-fog bg-snow mb-3.5">
                  <Image
                    src={product.thumbnailUrl}
                    alt={product.title}
                    fill
                    sizes="(max-width: 768px) 90vw, 420px"
                    className="object-cover pointer-events-none"
                  />
                  <span className="absolute top-3 left-3 inline-flex items-center h-6 px-2.5 rounded-full bg-midnight text-snow text-[11px] font-semibold">
                    {product.fileType}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2 text-xs text-slate mb-1">
                  <span className="font-semibold truncate">
                    {product.categoryName}
                  </span>
                  <span className="inline-flex items-center gap-1 font-semibold text-midnight shrink-0">
                    <Star className="size-3.5 fill-amber text-amber" />
                    {product.averageRating > 0
                      ? product.averageRating.toFixed(1)
                      : "New"}
                  </span>
                </div>

                <h3 className="font-display font-bold text-base text-midnight truncate">
                  {product.title}
                </h3>

                <div className="mt-3 pt-3 border-t border-fog flex items-center justify-between gap-3">
                  <span className="font-price font-extrabold text-lg text-midnight tabular-nums">
                    {formatPaisa(effectivePrice)}
                  </span>

                  <Link
                    href={ROUTES.productDetails(product.slug)}
                    className={buttonVariants({ size: "sm" })}
                  >
                    <span>Inspect Asset</span>
                    <ArrowUpRight className="size-3.5" />
                  </Link>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}