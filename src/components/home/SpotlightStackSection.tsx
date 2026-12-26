"use client";

import { useEffect, useState, type KeyboardEvent } from "react";
import Image from "next/image";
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
  MoveHorizontal,
  Pause,
  Play,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import type { PublicProduct } from "@/lib/api/catalog";
import { formatPaisa } from "@/lib/format";
import { DECK_FILE_TINTS, FeaturedDeckCard } from "./FeaturedDeckCard";

interface SidePeekCardProps {
  product: PublicProduct;
  side: "left" | "right";
  dragX: MotionValue<number>;
  prefersReducedMotion: boolean;
  onSelect: () => void;
}

function SidePeekCard({
  product,
  side,
  dragX,
  prefersReducedMotion,
  onSelect,
}: SidePeekCardProps) {
  const isLeft = side === "left";

  const peekX = useTransform(
    dragX,
    [-180, 0, 180],
    isLeft ? [-64, -24, 16] : [-16, 24, 64]
  );
  const peekScale = useTransform(
    dragX,
    [-180, 0, 180],
    isLeft ? [0.74, 0.82, 0.91] : [0.91, 0.82, 0.74]
  );
  const peekRotateY = useTransform(
    dragX,
    [-180, 0, 180],
    isLeft ? [18, 14, 6] : [-6, -14, -18]
  );
  const peekOpacity = useTransform(
    dragX,
    [-180, 0, 180],
    isLeft ? [0.45, 0.68, 0.92] : [0.92, 0.68, 0.45]
  );

  const effectivePrice = product.discountPrice ?? product.price;
  const frameTint = DECK_FILE_TINTS[product.fileType] ?? "bg-rose/70";

  return (
    <motion.button
      type="button"
      onClick={onSelect}
      aria-label={`View ${isLeft ? "previous" : "next"} featured asset: ${product.title}`}
      style={{
        transformPerspective: 1400,
        x: prefersReducedMotion ? (isLeft ? -24 : 24) : peekX,
        scale: prefersReducedMotion ? 0.82 : peekScale,
        rotateY: prefersReducedMotion ? (isLeft ? 14 : -14) : peekRotateY,
        opacity: prefersReducedMotion ? 0.7 : peekOpacity,
      }}
      className={`hidden lg:flex absolute ${
        isLeft ? "left-0" : "right-0"
      } w-[330px] h-[296px] bg-snow border border-fog rounded-card p-4 shadow-[0_12px_28px_-14px_rgba(11,18,32,0.12)] z-10 flex-col justify-between overflow-hidden text-left cursor-pointer group/peek focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-iris`}
    >
      <div
        className={`relative aspect-[4/3] w-full rounded-thumb ${frameTint} border border-fog overflow-hidden`}
      >
        <Image
          src={product.thumbnailUrl}
          alt={product.title}
          fill
          sizes="320px"
          className="object-cover pointer-events-none transition-transform duration-standard group-hover/peek:scale-[1.03]"
        />
        <span className="absolute top-2.5 left-2.5 inline-flex items-center h-6 px-2.5 rounded-full bg-snow/90 border border-fog font-label text-label-sm text-midnight">
          {product.categoryName}
        </span>
      </div>

      <div className="pt-3 flex items-center justify-between gap-2 w-full">
        <h4 className="font-heading text-base font-semibold text-midnight line-clamp-1">
          {product.title}
        </h4>
        <span className="font-price font-extrabold text-price-md text-midnight tabular-nums shrink-0">
          {formatPaisa(effectivePrice)}
        </span>
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-snow/35 backdrop-blur-[1.5px] transition-opacity duration-micro group-hover/peek:opacity-0"
      />
    </motion.button>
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
  const [manualPause, setManualPause] = useState(false);
  const prefersReducedMotion = Boolean(useReducedMotion());
  const dragX = useMotionValue(0);

  const total = stackItems.length;
  const isPaused = isHovered || isDragging || manualPause;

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

  const safeIndex = activeIndex % total;
  const activeProduct = stackItems[safeIndex];
  const prevProduct =
    total >= 3 ? stackItems[(safeIndex - 1 + total) % total] : null;
  const nextProduct = total >= 2 ? stackItems[(safeIndex + 1) % total] : null;

  function handleNext(): void {
    dragX.set(0);
    setActiveIndex((prev) => (prev + 1) % total);
  }

  function handlePrev(): void {
    dragX.set(0);
    setActiveIndex((prev) => (prev - 1 + total) % total);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>): void {
    if (total <= 1) return;
    if (event.key === "ArrowRight") {
      event.preventDefault();
      handleNext();
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      handlePrev();
    }
  }

  return (
    <section
      aria-label="Interactive featured deck"
      className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 py-10"
    >
      <div
        tabIndex={0}
        onKeyDown={handleKeyDown}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className="relative w-full rounded-card border border-fog bg-chalk overflow-hidden px-4 sm:px-8 py-7 sm:py-10 shadow-[0_10px_32px_-16px_rgba(11,18,32,0.08)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-iris"
      >
        {/* Radial Chalk -> Volt -> Lilac spotlight aura */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 58% 54% at 50% 52%, rgba(200,242,61,0.22) 0%, rgba(230,225,255,0.28) 44%, rgba(244,245,240,0) 76%)",
          }}
        />

        {/* Header Row */}
        <div className="relative z-10 flex flex-wrap items-end justify-between gap-4 mb-6 sm:mb-8">
          <div className="flex flex-col gap-1.5">
            <div className="inline-flex items-center gap-2">
              <span className="w-2 h-2 bg-volt shrink-0" aria-hidden="true" />
              <span className="font-eyebrow text-eyebrow uppercase text-midnight">
                Featured Deck
              </span>
            </div>
            <h2 className="font-h2 text-2xl sm:text-h2 text-midnight">
              Spotlight drops you can ship today
            </h2>
          </div>

          {total > 1 ? (
            <>
              <span className="sm:hidden inline-flex items-center h-7 px-3 rounded-full bg-snow border border-fog font-label text-label-sm text-midnight tabular-nums">
                {String(safeIndex + 1).padStart(2, "0")} /{" "}
                {String(total).padStart(2, "0")}
              </span>

              <div className="hidden sm:inline-flex items-center gap-2 p-1.5 rounded-full bg-snow border border-fog shadow-[0_6px_18px_-10px_rgba(11,18,32,0.1)]">
                <span className="inline-flex items-center h-8 px-3.5 rounded-full bg-chalk font-label text-label-sm text-midnight tabular-nums">
                  {String(safeIndex + 1).padStart(2, "0")} /{" "}
                  {String(total).padStart(2, "0")}
                </span>

                <Button
                  type="button"
                  variant="outline"
                  size="icon-sm"
                  aria-label={
                    manualPause
                      ? "Resume auto-rotation"
                      : "Pause auto-rotation"
                  }
                  onClick={() => setManualPause((prev) => !prev)}
                  className={`size-8 rounded-full ${
                    manualPause
                      ? "bg-butter border-fog text-midnight"
                      : "bg-snow border-fog text-midnight"
                  }`}
                >
                  {manualPause ? (
                    <Play className="size-3.5" aria-hidden="true" />
                  ) : (
                    <Pause className="size-3.5" aria-hidden="true" />
                  )}
                </Button>

                <Button
                  type="button"
                  variant="outline"
                  size="icon-sm"
                  aria-label="Previous card"
                  onClick={handlePrev}
                  className="size-8 rounded-full bg-snow border-fog text-midnight"
                >
                  <ArrowLeft className="size-4" aria-hidden="true" />
                </Button>

                <Button
                  type="button"
                  variant="secondary"
                  size="icon-sm"
                  aria-label="Next card"
                  onClick={handleNext}
                  className="size-8 rounded-full"
                >
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Button>
              </div>
            </>
          ) : null}
        </div>

        {/* 3D Perspective Coverflow Stage (Desktop) + Peeking Strip (Mobile/Tablet) */}
        <div
          className="relative z-10 w-full lg:min-h-[372px] flex items-stretch lg:items-center justify-start lg:justify-center gap-3"
          style={{ perspective: "1400px" }}
        >
          {prevProduct ? (
            <SidePeekCard
              product={prevProduct}
              side="left"
              dragX={dragX}
              prefersReducedMotion={prefersReducedMotion}
              onSelect={handlePrev}
            />
          ) : null}

          <div className="relative z-30 flex justify-center flex-1 min-w-0 lg:flex-none lg:w-full">
            <FeaturedDeckCard
              product={activeProduct}
              total={total}
              dragX={dragX}
              prefersReducedMotion={prefersReducedMotion}
              onDragStart={() => setIsDragging(true)}
              onDragEnd={() => setIsDragging(false)}
              onSwipeNext={handleNext}
              onSwipePrev={handlePrev}
            />
          </div>

          {/* Mobile / Tablet slim peeking edge */}
          {nextProduct ? (
            <button
              type="button"
              onClick={handleNext}
              aria-label={`Next asset: ${nextProduct.title}`}
              className="lg:hidden w-11 sm:w-14 shrink-0 bg-snow border border-fog rounded-card p-2 opacity-65 hover:opacity-90 transition-opacity flex flex-col gap-2.5 overflow-hidden cursor-pointer"
            >
              <div
                className={`relative w-full h-36 rounded-thumb ${
                  DECK_FILE_TINTS[nextProduct.fileType] ?? "bg-aqua/70"
                } overflow-hidden`}
              >
                <Image
                  src={nextProduct.thumbnailUrl}
                  alt=""
                  fill
                  sizes="64px"
                  className="object-cover"
                />
              </div>
              <span className="h-2.5 w-7 rounded bg-fog" />
              <span className="h-2.5 w-5 rounded bg-chalk" />
            </button>
          ) : null}

          {nextProduct ? (
            <SidePeekCard
              product={nextProduct}
              side="right"
              dragX={dragX}
              prefersReducedMotion={prefersReducedMotion}
              onSelect={handleNext}
            />
          ) : null}
        </div>

        {/* Bottom Control Dock (Desktop Capsule + Mobile Compact Dots) */}
        {total > 1 ? (
          <div className="relative z-10 mt-6 flex flex-wrap items-center justify-between gap-4">
            <div className="hidden lg:block w-[170px]" aria-hidden="true" />

            {/* Desktop & Tablet Capsule Thumbnail Progress Dock */}
            <div className="hidden sm:inline-flex items-center gap-1.5 p-1.5 rounded-full bg-snow border border-fog shadow-[0_6px_18px_-10px_rgba(11,18,32,0.08)] mx-auto lg:mx-0 max-w-full overflow-x-auto">
              {stackItems.map((item, idx) => {
                const isActive = idx === safeIndex;
                return (
                  <button
                    key={item._id}
                    type="button"
                    aria-label={`Show featured asset ${idx + 1}: ${item.title}`}
                    onClick={() => {
                      dragX.set(0);
                      setActiveIndex(idx);
                    }}
                    className={`relative h-8 rounded-full flex items-center gap-2 overflow-hidden cursor-pointer shrink-0 transition-all duration-micro ${
                      isActive
                        ? "px-3.5 bg-midnight text-snow"
                        : "px-2 bg-chalk hover:bg-fog/70"
                    }`}
                  >
                    <span className="relative w-4 h-4 rounded overflow-hidden border border-fog shrink-0">
                      <Image
                        src={item.thumbnailUrl}
                        alt=""
                        fill
                        sizes="16px"
                        className="object-cover"
                      />
                    </span>
                    {isActive ? (
                      <>
                        <span className="font-label text-label-sm whitespace-nowrap">
                          {item.categoryName}
                        </span>
                        <motion.span
                          key={`${safeIndex}-${String(isPaused)}`}
                          aria-hidden="true"
                          initial={{ scaleX: isPaused || prefersReducedMotion ? 0.5 : 0 }}
                          animate={{ scaleX: isPaused || prefersReducedMotion ? 0.5 : 1 }}
                          transition={
                            isPaused || prefersReducedMotion
                              ? { duration: 0.2 }
                              : { duration: 3.5, ease: "linear" }
                          }
                          style={{ transformOrigin: "left" }}
                          className="absolute bottom-0 inset-x-0 h-1 bg-volt rounded-full"
                        />
                      </>
                    ) : null}
                  </button>
                );
              })}
            </div>

            {/* Mobile Compact Dot Progress Bar */}
            <div className="flex sm:hidden items-center justify-between w-full">
              <div className="flex items-center">
                {stackItems.map((item, idx) => {
                  const isActive = idx === safeIndex;
                  return (
                    <button
                      key={item._id}
                      type="button"
                      aria-label={`Go to featured asset ${idx + 1}`}
                      onClick={() => {
                        dragX.set(0);
                        setActiveIndex(idx);
                      }}
                      className="min-h-9 px-1 inline-flex items-center justify-center cursor-pointer"
                    >
                      <span
                        className={`block h-2 rounded-full transition-all duration-micro ${
                          isActive
                            ? "w-7 bg-midnight relative overflow-hidden"
                            : "w-2 bg-fog"
                        }`}
                      >
                        {isActive ? (
                          <span className="absolute inset-y-0 left-0 w-1/2 bg-volt rounded-full" />
                        ) : null}
                      </span>
                    </button>
                  );
                })}
              </div>
              <span className="font-caption text-caption text-slate">Swipe</span>
            </div>

            <span className="hidden lg:inline-flex items-center gap-1.5 font-caption text-caption text-slate">
              <MoveHorizontal
                size={15}
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <span>Drag, click sides, or use arrows</span>
            </span>
          </div>
        ) : null}
      </div>
    </section>
  );
}