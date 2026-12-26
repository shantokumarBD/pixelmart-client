"use client";

import { useRef, useState, type PointerEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
} from "motion/react";
import { ArrowRight, Star } from "lucide-react";
import { ROUTES, type DigitalFileType } from "@/constants/domain";
import { useDesktopMotion } from "@/hooks/useDesktopMotion";
import type { PublicProduct } from "@/lib/api/catalog";
import { formatPaisa } from "@/lib/format";
import { DURATION, EASE_PIXEL, SPRING_SNAPPY, SPRING_UI } from "@/lib/motion";

type TrendingMode = "sales" | "rating";

const FILE_TYPE_TINTS: Record<DigitalFileType, string> = {
  FIG: "bg-lilac",
  HTML: "bg-mint",
  ZIP: "bg-sky",
  PDF: "bg-butter",
  EPUB: "bg-butter",
  PSD: "bg-peach",
  AI: "bg-peach",
  SKETCH: "bg-rose",
  MP4: "bg-aqua",
};

export function TrendingProductsSection({
  products,
}: {
  products: PublicProduct[];
}) {
  const listRef = useRef<HTMLDivElement | null>(null);
  const canUseDesktopMotion = useDesktopMotion();

  const [mode, setMode] = useState<TrendingMode>("sales");
  const [hoveredProductId, setHoveredProductId] = useState<string | null>(null);

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const previewX = useSpring(rawX, SPRING_UI);
  const previewY = useSpring(rawY, SPRING_UI);

  if (products.length === 0) {
    return null;
  }

  const rankedProducts = [...products]
    .sort((a, b) => {
      if (mode === "rating") {
        if (b.averageRating !== a.averageRating) {
          return b.averageRating - a.averageRating;
        }
        return b.totalSales - a.totalSales;
      }
      return b.totalSales - a.totalSales;
    })
    .slice(0, 5);

  const hoveredProduct =
    rankedProducts.find((item) => item._id === hoveredProductId) ?? null;

  function handleListPointerMove(event: PointerEvent<HTMLDivElement>): void {
    if (!canUseDesktopMotion || event.pointerType !== "mouse") return;
    const container = listRef.current;
    if (!container) return;

    const rect = container.getBoundingClientRect();
    const offsetX = Math.min(
      Math.max(event.clientX - rect.left + 24, 16),
      Math.max(16, rect.width - 280)
    );
    const offsetY = Math.max(event.clientY - rect.top - 90, 0);

    rawX.set(offsetX);
    rawY.set(offsetY);
  }

  return (
    <section
      aria-label="Trending products"
      className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 py-12"
    >
      {/* Header Row */}
      <div className="flex flex-wrap items-end justify-between gap-6 mb-8">
        <div className="flex flex-col gap-2.5 max-w-xl">
          <div className="inline-flex items-center gap-2.5">
            <span className="w-2 h-2 bg-volt shrink-0" aria-hidden="true" />
            <span className="font-heading text-eyebrow uppercase text-midnight">
              Trending
            </span>
          </div>
          <h2 className="font-heading text-h2 sm:text-h1 text-midnight">
            Trending now
          </h2>
          <p className="font-body text-body-sm sm:text-body text-slate">
            The top-ranked digital products on PixelMart, backed by verified buyer downloads and ratings.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          {/* Segmented Toggle */}
          <div
            role="tablist"
            aria-label="Trending ranking mode"
            className="inline-flex items-center p-1 rounded-full bg-snow border border-fog"
          >
            {(
              [
                { id: "sales", label: "By sales" },
                { id: "rating", label: "Top rated" },
              ] as const
            ).map((tab) => {
              const active = mode === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setMode(tab.id)}
                  className={`relative h-9 px-4 rounded-full font-label text-label-sm transition-colors cursor-pointer ${
                    active ? "text-snow" : "text-slate hover:text-midnight"
                  }`}
                >
                  {active ? (
                    <motion.span
                      layoutId="trending-mode-pill"
                      transition={SPRING_SNAPPY}
                      aria-hidden="true"
                      className="absolute inset-0 rounded-full bg-midnight"
                    />
                  ) : null}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>

          <Link
            href={`${ROUTES.explore}?sort=popular`}
            className="inline-flex items-center gap-1.5 font-label text-label-md text-iris hover:underline"
          >
            <span>See the top sellers</span>
            <ArrowRight size={17} strokeWidth={1.75} aria-hidden="true" />
          </Link>
        </div>
      </div>

      {/* 5-Row Ranked List + Cursor Floating Preview */}
      <div
        ref={listRef}
        onPointerMove={handleListPointerMove}
        onPointerLeave={() => setHoveredProductId(null)}
        className="relative flex flex-col gap-3.5"
      >
        {rankedProducts.map((product, index) => {
          const isHovered = hoveredProductId === product._id;
          const isDimmed =
            canUseDesktopMotion && hoveredProductId !== null && !isHovered;
          const tint = FILE_TYPE_TINTS[product.fileType] ?? "bg-lilac";
          const effectivePrice = product.discountPrice ?? product.price;

          return (
            <Link
              key={product._id}
              href={ROUTES.productDetails(product.slug)}
              onPointerEnter={() => {
                if (canUseDesktopMotion) {
                  setHoveredProductId(product._id);
                }
              }}
              className={`group rounded-card border px-3.5 py-3.5 sm:px-6 sm:py-5 flex items-center gap-2.5 sm:gap-6 transition-all duration-micro ${
                isHovered
                  ? "bg-volt/25 border-volt shadow-[0_8px_24px_-12px_rgba(11,18,32,0.14)]"
                  : "bg-snow border-fog shadow-[0_1px_2px_rgba(11,18,32,0.06)]"
              } ${isDimmed ? "opacity-50" : "opacity-100"}`}
            >
              {/* Outlined Rank Numeral */}
              <span className="font-display font-bold text-xl sm:text-[50px] leading-none tabular-nums w-7 sm:w-16 shrink-0 text-transparent [-webkit-text-stroke:1.25px_#0B1220] sm:[-webkit-text-stroke:1.5px_#0B1220]">
                0{index + 1}
              </span>

              {/* Thumbnail */}
              <div
                className={`relative w-12 h-12 sm:w-24 sm:h-20 rounded-input sm:rounded-thumb ${tint} border border-fog shrink-0 overflow-hidden`}
              >
                <Image
                  src={product.thumbnailUrl}
                  alt={product.title}
                  fill
                  sizes="(max-width: 640px) 48px, 96px"
                  className="object-cover"
                />
              </div>

              {/* Meta */}
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2 mb-0.5 sm:mb-1">
                  <h3 className="font-heading text-sm sm:text-h3 text-midnight line-clamp-2 sm:line-clamp-none sm:truncate">
                    {product.title}
                  </h3>
                  <span
                    className={`hidden sm:inline-flex items-center h-6 px-2.5 rounded-full ${tint} font-label text-label-sm text-midnight shrink-0`}
                  >
                    {product.categoryName}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 font-body text-xs sm:text-body-sm text-slate">
                  <span className="inline-flex items-center gap-1 text-midnight font-medium tabular-nums">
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
                  <span className="tabular-nums">{product.totalSales} sales</span>
                  <span className="hidden sm:inline truncate">
                    by {product.sellerName}
                  </span>
                </div>
              </div>

              {/* Price + Desktop Arrow */}
              <div className="flex items-center gap-3 sm:gap-5 shrink-0">
                <span className="font-price font-extrabold text-sm sm:text-2xl text-midnight tabular-nums">
                  {formatPaisa(effectivePrice)}
                </span>
                <span
                  className={`hidden sm:inline-flex w-11 h-11 rounded-full border items-center justify-center transition-colors duration-micro ${
                    isHovered
                      ? "bg-midnight border-midnight text-volt"
                      : "bg-chalk border-fog text-midnight"
                  }`}
                >
                  <ArrowRight
                    size={17}
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                </span>
              </div>
            </Link>
          );
        })}

        {/* Floating Tilted Preview Card (Desktop Hover Only) */}
        <AnimatePresence>
          {canUseDesktopMotion && hoveredProduct ? (
            <motion.div
              key={hoveredProduct._id}
              aria-hidden="true"
              style={{ left: previewX, top: previewY }}
              initial={{ opacity: 0, scale: 0.92, rotate: 0 }}
              animate={{ opacity: 1, scale: 1, rotate: 3 }}
              exit={{ opacity: 0, scale: 0.92 }}
              transition={{ duration: DURATION.micro, ease: EASE_PIXEL }}
              className="pointer-events-none absolute z-30 hidden lg:block w-64 bg-snow border border-fog rounded-card p-3.5 shadow-[0_18px_40px_-14px_rgba(11,18,32,0.22)]"
            >
              <div className="relative w-full h-36 rounded-thumb bg-lilac border border-fog mb-3 overflow-hidden">
                <Image
                  src={hoveredProduct.thumbnailUrl}
                  alt={hoveredProduct.title}
                  fill
                  sizes="256px"
                  className="object-cover"
                />
                <span className="absolute top-2.5 left-2.5 inline-flex items-center h-5 px-2 rounded-full bg-snow/95 border border-fog font-label text-[11px] text-midnight">
                  .{hoveredProduct.fileType}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="font-heading text-label-md text-midnight truncate">
                  {hoveredProduct.title}
                </span>
                <span className="font-price font-extrabold text-label-md text-midnight tabular-nums shrink-0">
                  {formatPaisa(
                    hoveredProduct.discountPrice ?? hoveredProduct.price
                  )}
                </span>
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
    </section>
  );
}