"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type MotionValue,
} from "motion/react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  MoveHorizontal,
  Pause,
  Star,
} from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { ROUTES } from "@/constants/domain";
import type { PublicProduct } from "@/lib/api/catalog";
import { formatPaisa } from "@/lib/format";
import { SPRING_UI } from "@/lib/motion";

interface DeckCardProps {
  product: PublicProduct;
  offset: number;
  total: number;
  dragX: MotionValue<number>;
  prefersReducedMotion: boolean;
  onDragStart: () => void;
  onDragEnd: () => void;
  onSwipeNext: () => void;
  onSwipePrev: () => void;
}

function DeckCard({
  product,
  offset,
  total,
  dragX,
  prefersReducedMotion,
  onDragStart,
  onDragEnd,
  onSwipeNext,
  onSwipePrev,
}: DeckCardProps) {
  const isFront = offset === 0;
  const isVisible = offset <= 2;

  const frontRotate = useTransform(dragX, [-160, 0, 160], [-8, 0, 8]);
  const nextPillOpacity = useTransform(dragX, [24, 88], [0, 1]);
  const prevPillOpacity = useTransform(dragX, [-88, -24], [1, 0]);
  const backScaleBoost = useTransform(
    dragX,
    [-160, 0, 160],
    [0.99, 0.95, 0.99]
  );

  const effectivePrice = product.discountPrice ?? product.price;
  const hasDiscount =
    product.discountPrice !== null && product.discountPrice < product.price;

  return (
    <motion.div
      style={{
        zIndex: total - offset,
        pointerEvents: isFront ? "auto" : "none",
        x: isFront ? dragX : 0,
        rotate: isFront && !prefersReducedMotion ? frontRotate : 0,
        scale:
          offset === 1 && !prefersReducedMotion
            ? backScaleBoost
            : isVisible
            ? 1 - offset * 0.05
            : 0.86,
        transformOrigin: "center top",
      }}
      initial={false}
      animate={{
        y: isVisible ? offset * 12 : 30,
        opacity: isFront ? 1 : offset === 1 ? 0.9 : offset === 2 ? 0.72 : 0,
      }}
      transition={SPRING_UI}
      drag={isFront && total > 1 && !prefersReducedMotion ? "x" : false}
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.42}
      onDragStart={onDragStart}
      onDragEnd={(_event, info) => {
        onDragEnd();
        if (info.offset.x > 65) {
          onSwipeNext();
        } else if (info.offset.x < -65) {
          onSwipePrev();
        }
        dragX.set(0);
      }}
      className={`absolute top-0 w-full max-w-[780px] rounded-card border border-fog bg-snow p-4 sm:p-6 shadow-[0_12px_32px_-12px_rgba(11,18,32,0.14)] grid grid-cols-1 md:grid-cols-12 gap-5 md:gap-7 items-center select-none will-change-transform ${
        isFront && total > 1 ? "cursor-grab active:cursor-grabbing" : ""
      }`}
    >
      {/* Drag Direction Badges (Front Card Only) */}
      {isFront && !prefersReducedMotion ? (
        <>
          <motion.span
            style={{ opacity: nextPillOpacity }}
            aria-hidden="true"
            className="pointer-events-none absolute top-4 right-4 z-30 inline-flex items-center gap-1 h-7 px-3 rounded-full bg-volt text-on-volt font-label text-label-sm shadow-sm"
          >
            <span>Next</span>
            <ArrowRight size={13} strokeWidth={2} />
          </motion.span>
          <motion.span
            style={{ opacity: prevPillOpacity }}
            aria-hidden="true"
            className="pointer-events-none absolute top-4 left-4 z-30 inline-flex items-center gap-1 h-7 px-3 rounded-full bg-lilac text-midnight font-label text-label-sm border border-fog shadow-sm"
          >
            <ArrowLeft size={13} strokeWidth={2} />
            <span>Previous</span>
          </motion.span>
        </>
      ) : null}

      {/* Left Thumbnail Column */}
      <div className="md:col-span-6 relative h-[200px] sm:h-[268px] rounded-thumb overflow-hidden border border-fog bg-lilac">
        <Image
          src={product.thumbnailUrl}
          alt={product.title}
          fill
          sizes="(max-width: 768px) 92vw, 380px"
          className="object-cover pointer-events-none"
        />
        <span className="absolute top-3 left-3 inline-flex items-center h-7 px-3 rounded-full bg-snow/95 border border-fog font-label text-label-sm text-midnight">
          {product.categoryName}
        </span>
      </div>

      {/* Right Details Column */}
      <div className="md:col-span-6 flex flex-col justify-between h-full py-1 gap-4">
        <div className="flex flex-col gap-2.5">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center h-6 px-2.5 rounded-full bg-chalk border border-fog font-label text-label-sm text-midnight">
              .{product.fileType}
            </span>
            <span className="inline-flex items-center gap-1 font-label text-label-sm text-midnight tabular-nums">
              <Star
                size={15}
                strokeWidth={1.75}
                className="text-amber fill-amber"
                aria-hidden="true"
              />
              {product.averageRating > 0
                ? product.averageRating.toFixed(1)
                : "New"}
              {product.reviewCount > 0 ? (
                <span className="text-slate font-normal">
                  ({product.reviewCount})
                </span>
              ) : null}
            </span>
          </div>

          <h3 className="font-heading text-h3 sm:text-h2 text-midnight line-clamp-2">
            {product.title}
          </h3>

          <p className="font-body text-body-sm text-slate truncate">
            by {product.sellerName}
          </p>
        </div>

        <div className="flex items-center justify-between gap-3 pt-3 border-t border-fog">
          <div className="flex items-baseline gap-2 tabular-nums">
            <span className="font-price font-extrabold text-xl sm:text-2xl text-midnight">
              {formatPaisa(effectivePrice)}
            </span>
            {hasDiscount ? (
              <span className="font-price text-body-sm text-slate line-through">
                {formatPaisa(product.price)}
              </span>
            ) : null}
          </div>

          <Link
            href={ROUTES.productDetails(product.slug)}
            className={buttonVariants({ size: "sm" })}
          >
            <span>Inspect Asset</span>
            <ArrowUpRight size={15} strokeWidth={1.75} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </motion.div>
  );
}

export function SpotlightStackSection({
  products,
}: {
  products: PublicProduct[];
}) {
  const stackItems = products.slice(0, 6);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const prefersReducedMotion = Boolean(useReducedMotion());
  const dragX = useMotionValue(0);

  const total = stackItems.length;
  const isPaused = isHovered || isDragging;

  useEffect(() => {
    if (total <= 1 || isPaused || prefersReducedMotion) {
      return;
    }

    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % total);
    }, 3500);

    return () => window.clearInterval(timer);
  }, [isPaused, prefersReducedMotion, total]);

  if (total === 0) {
    return null;
  }

  function handleNext(): void {
    dragX.set(0);
    setActiveIndex((prev) => (prev + 1) % total);
  }

  function handlePrev(): void {
    dragX.set(0);
    setActiveIndex((prev) => (prev - 1 + total) % total);
  }

  return (
    <section
      aria-label="Interactive featured deck"
      className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 py-12"
    >
      <div
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className="rounded-card border border-fog bg-snow/70 p-6 sm:p-10 flex flex-col gap-7"
      >
        {/* Top Row: Title + Paused Pill + Counter + Arrows */}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="flex flex-col gap-1.5">
            <span className="font-heading text-eyebrow uppercase text-slate">
              Featured Deck
            </span>
            <h2 className="font-heading text-h2 text-midnight">
              Swipe through our featured deck
            </h2>
          </div>

          {total > 1 ? (
            <div className="flex flex-wrap items-center gap-2.5">
              {isPaused && !prefersReducedMotion ? (
                <span className="inline-flex items-center gap-1.5 h-8 px-3 rounded-full bg-butter border border-fog font-label text-label-sm text-midnight">
                  <Pause size={13} strokeWidth={2} aria-hidden="true" />
                  <span>Paused</span>
                </span>
              ) : null}

              <span className="inline-flex items-center h-9 px-3.5 rounded-full bg-snow border border-fog font-label text-label-sm text-midnight tabular-nums">
                {String(activeIndex + 1).padStart(2, "0")} /{" "}
                {String(total).padStart(2, "0")}
              </span>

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
            </div>
          ) : null}
        </div>

        {/* Center Draggable Stack */}
        <div className="relative w-full h-[460px] md:h-[348px] flex items-start justify-center overflow-x-clip">
          {stackItems.map((product, index) => {
            const offset = (index - activeIndex + total) % total;

            return (
              <DeckCard
                key={product._id}
                product={product}
                offset={offset}
                total={total}
                dragX={dragX}
                prefersReducedMotion={prefersReducedMotion}
                onDragStart={() => setIsDragging(true)}
                onDragEnd={() => setIsDragging(false)}
                onSwipeNext={handleNext}
                onSwipePrev={handlePrev}
              />
            );
          })}
        </div>

        {/* Bottom Progress Dots + Hint */}
        {total > 1 ? (
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex items-center gap-2">
              {stackItems.map((item, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={item._id}
                    type="button"
                    aria-label={`Show featured asset ${idx + 1}`}
                    onClick={() => {
                      dragX.set(0);
                      setActiveIndex(idx);
                    }}
                    className={`h-2 rounded-full transition-all duration-micro cursor-pointer ${
                      isActive
                        ? "w-6 bg-midnight"
                        : "w-2 bg-fog hover:bg-slate"
                    }`}
                  />
                );
              })}
            </div>

            <span className="inline-flex items-center gap-1.5 font-caption text-caption text-slate">
              <MoveHorizontal size={14} strokeWidth={1.75} aria-hidden="true" />
              <span>Drag or use arrows</span>
            </span>
          </div>
        ) : null}
      </div>
    </section>
  );
}