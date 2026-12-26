"use client";

import { useState, type PointerEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react";
import { ArrowRight, ArrowUpRight, Search } from "lucide-react";
import { MagneticButton } from "@/components/motion/MagneticButton";
import { VelocityMarquee } from "@/components/motion/VelocityMarquee";
import { buttonVariants } from "@/components/ui/button";
import { ROUTES, type DigitalFileType } from "@/constants/domain";
import { useDesktopMotion } from "@/hooks/useDesktopMotion";
import type { CategoryItem, PublicProduct } from "@/lib/api/catalog";
import { formatPaisa } from "@/lib/format";
import { DURATION, EASE_PIXEL, SPRING_UI } from "@/lib/motion";

const CHIP_TINTS = [
  "bg-lilac",
  "bg-mint",
  "bg-sky",
  "bg-peach",
  "bg-rose",
  "bg-butter",
  "bg-aqua",
] as const;

const FILE_TINTS: Record<DigitalFileType, string> = {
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

interface HeroSectionProps {
  categories: CategoryItem[];
  previewProducts: PublicProduct[];
}

function buildRailItems(products: PublicProduct[]): PublicProduct[] {
  if (products.length === 0) return [];
  const count = Math.max(products.length, 6);
  return Array.from({ length: count }, (_, idx) => products[idx % products.length]);
}

export function HeroSection({
  categories,
  previewProducts,
}: HeroSectionProps) {
  const prefersReducedMotion = useReducedMotion();
  const canUseDesktopMotion = useDesktopMotion();

  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [searchText, setSearchText] = useState("");

  const cursorX = useMotionValue(0);
  const cursorY = useMotionValue(0);
  const topRailShiftX = useSpring(
    useTransform(cursorX, [-0.5, 0.5], [14, -14]),
    SPRING_UI
  );
  const bottomRailShiftX = useSpring(
    useTransform(cursorX, [-0.5, 0.5], [-14, 14]),
    SPRING_UI
  );
  const railShiftY = useSpring(
    useTransform(cursorY, [-0.5, 0.5], [6, -6]),
    SPRING_UI
  );

  function handleHeroPointerMove(event: PointerEvent<HTMLElement>): void {
    if (!canUseDesktopMotion || event.pointerType !== "mouse") return;
    const rect = event.currentTarget.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    cursorX.set((event.clientX - rect.left) / rect.width - 0.5);
    cursorY.set((event.clientY - rect.top) / rect.height - 0.5);
  }

  function handleHeroPointerLeave(): void {
    cursorX.set(0);
    cursorY.set(0);
  }

  const topRail = buildRailItems(previewProducts);
  const bottomRail = [...topRail].reverse();

  const liveSuggestions = categories
    .filter((cat) =>
      searchText.trim()
        ? cat.name.toLowerCase().includes(searchText.trim().toLowerCase())
        : true
    )
    .slice(0, 4);

  return (
    <section
      onPointerMove={handleHeroPointerMove}
      onPointerLeave={handleHeroPointerLeave}
      className="w-full pt-10 sm:pt-14 pb-10 flex flex-col items-center overflow-x-clip"
    >
      <div className="max-w-[1040px] w-full mx-auto px-4 sm:px-6 flex flex-col items-center text-center">
        {/* Eyebrow */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: DURATION.standard, ease: EASE_PIXEL }}
          className="inline-flex items-center gap-2.5 mb-4"
        >
          <span className="w-2 h-2 bg-volt shrink-0" aria-hidden="true" />
          <span className="font-heading text-eyebrow uppercase text-midnight">
            Made by independent creators
          </span>
        </motion.div>

        {/* Display Headline with Volt Highlighter Stroke */}
        <h1 className="font-heading font-bold text-4xl sm:text-6xl lg:text-[68px] lg:leading-[1.1] tracking-tight text-midnight mb-5">
          <span className="block overflow-hidden">
            <motion.span
              initial={prefersReducedMotion ? false : { y: "100%", opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: DURATION.expressive, ease: EASE_PIXEL }}
              className="inline-block"
            >
              Find the asset that
            </motion.span>
          </span>
          <span className="block overflow-hidden">
            <motion.span
              initial={prefersReducedMotion ? false : { y: "100%", opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{
                duration: DURATION.expressive,
                delay: prefersReducedMotion ? 0 : 0.09,
                ease: EASE_PIXEL,
              }}
              className="inline-block"
            >
              <span className="relative inline-block px-1.5">
                <span className="relative z-10">finishes</span>
                <motion.span
                  initial={prefersReducedMotion ? false : { scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{
                    duration: DURATION.reveal,
                    delay: prefersReducedMotion ? 0 : 0.25,
                    ease: EASE_PIXEL,
                  }}
                  style={{ originX: 0 }}
                  className="absolute left-0 right-0 bottom-1.5 h-3.5 sm:h-4 bg-volt rounded-sm -rotate-1 z-0"
                  aria-hidden="true"
                />
              </span>{" "}
              your project
            </motion.span>
          </span>
        </h1>

        <motion.p
          initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: DURATION.expressive,
            delay: prefersReducedMotion ? 0 : 0.16,
            ease: EASE_PIXEL,
          }}
          className="text-base sm:text-lg text-slate max-w-2xl mb-8 leading-relaxed"
        >
          Curated UI kits, production website templates, clean source code, and studio graphics crafted by independent makers priced in ৳ BDT.
        </motion.p>

        {/* Search Pill with ambient lime glow & suggestion dropdown */}
        <div className="relative w-full max-w-[820px] mb-5">
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute -inset-3 rounded-[28px] sm:rounded-full blur-2xl transition-opacity duration-standard ${
              isSearchFocused ? "bg-volt/40 opacity-100" : "bg-volt/20 opacity-70"
            }`}
          />

          <form
            action={ROUTES.explore}
            method="GET"
            className={`relative z-10 w-full bg-snow rounded-[24px] sm:rounded-full p-2.5 sm:p-2 sm:pl-3 flex flex-col sm:flex-row items-stretch sm:items-center gap-2 transition-all duration-standard ${
              isSearchFocused
                ? "border-2 border-volt shadow-[0_16px_40px_-12px_rgba(200,242,61,0.45)]"
                : "border border-fog shadow-[0_12px_32px_-12px_rgba(11,18,32,0.14)]"
            }`}
          >
            <label htmlFor="hero-category" className="sr-only">
              Asset category
            </label>
            <select
              id="hero-category"
              name="category"
              className="h-11 sm:h-13 pl-3.5 pr-8 rounded-2xl sm:rounded-full bg-chalk border border-fog text-sm font-semibold text-midnight focus:outline-none focus:ring-2 focus:ring-iris w-full sm:w-auto shrink-0 cursor-pointer"
            >
              <option value="">All assets</option>
              {categories.map((cat) => (
                <option key={cat._id} value={cat._id}>
                  {cat.name}
                </option>
              ))}
            </select>

            <label htmlFor="hero-search" className="sr-only">
              Search digital assets
            </label>
            <input
              id="hero-search"
              name="search"
              type="search"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              onFocus={() => setIsSearchFocused(true)}
              onBlur={() => setIsSearchFocused(false)}
              placeholder="Search UI kits, templates, source code..."
              className="flex-1 min-w-0 h-11 sm:h-13 bg-transparent border-0 text-sm sm:text-base text-midnight placeholder:text-slate focus:outline-none px-2.5"
            />

            <button
              type="submit"
              aria-label="Search PixelMart"
              className="h-11 sm:h-13 sm:w-13 px-5 sm:px-0 rounded-2xl sm:rounded-full bg-volt text-midnight inline-flex items-center justify-center gap-1.5 font-semibold text-sm shrink-0 hover:brightness-95 transition-all cursor-pointer"
            >
              <span className="sm:hidden">Search</span>
              <ArrowRight size={20} strokeWidth={2} aria-hidden="true" />
            </button>
          </form>

          <AnimatePresence>
            {isSearchFocused && liveSuggestions.length > 0 ? (
              <motion.div
                initial={
                  prefersReducedMotion
                    ? { opacity: 0 }
                    : { opacity: 0, y: 8, scale: 0.98 }
                }
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 6, scale: 0.98 }}
                transition={{ duration: DURATION.micro, ease: EASE_PIXEL }}
                className="absolute left-0 right-0 top-full mt-2 z-30 bg-snow border border-fog rounded-card p-2 shadow-[0_16px_36px_-12px_rgba(11,18,32,0.16)] text-left"
              >
                <p className="px-3 py-1 font-caption text-caption text-slate">
                  Popular categories
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1">
                  {liveSuggestions.map((cat) => (
                    <Link
                      key={cat._id}
                      href={`${ROUTES.explore}?category=${encodeURIComponent(cat._id)}`}
                      onMouseDown={(e) => e.preventDefault()}
                      className="flex items-center justify-between px-3 py-2 rounded-input hover:bg-chalk text-sm font-semibold text-midnight transition-colors"
                    >
                      <span className="inline-flex items-center gap-2">
                        <Search
                          size={14}
                          strokeWidth={1.75}
                          className="text-slate"
                          aria-hidden="true"
                        />
                        {cat.name}
                      </span>
                      <ArrowUpRight
                        size={14}
                        strokeWidth={1.75}
                        className="text-slate"
                        aria-hidden="true"
                      />
                    </Link>
                  ))}
                </div>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>

        {/* Dynamic Category Quick Chips */}
        {categories.length > 0 ? (
          <div className="flex flex-wrap items-center justify-center gap-2 mb-7">
            {categories.slice(0, 7).map((cat, idx) => (
              <Link
                key={cat._id}
                href={`${ROUTES.explore}?category=${encodeURIComponent(cat._id)}`}
                className={`inline-flex items-center min-h-9 px-3.5 rounded-full ${CHIP_TINTS[idx % CHIP_TINTS.length]} border border-fog text-xs font-semibold text-midnight hover:-translate-y-0.5 transition-transform`}
              >
                {cat.name}
              </Link>
            ))}
          </div>
        ) : null}

        {/* CTAs */}
        <div className="flex flex-wrap items-center justify-center gap-5 mb-4">
          <MagneticButton>
            <Link
              href={ROUTES.explore}
              className={`group ${buttonVariants({ variant: "default", size: "lg" })} shadow-[0_12px_28px_-10px_rgba(200,242,61,0.75)]`}
            >
              <span>Explore Products</span>
              <ArrowUpRight
                size={18}
                strokeWidth={2}
                className="transition-transform duration-micro group-hover:translate-x-1 group-hover:-translate-y-0.5"
                aria-hidden="true"
              />
            </Link>
          </MagneticButton>

          <Link
            href={ROUTES.becomeSeller}
            className="inline-flex items-center gap-1.5 font-semibold text-sm text-iris hover:underline px-2 py-2"
          >
            <span>Become a Seller</span>
            <ArrowRight size={16} strokeWidth={2} aria-hidden="true" />
          </Link>
        </div>
      </div>

      {/* Dual Opposite Full-Bleed Preview Rails (Live MongoDB Products) */}
      {topRail.length > 0 ? (
        <div className="w-full mt-8 flex flex-col gap-4 px-2 sm:px-0">
          <motion.div
            style={
              canUseDesktopMotion
                ? { x: topRailShiftX, y: railShiftY }
                : undefined
            }
          >
            <VelocityMarquee direction="left" durationSeconds={42}>
              {topRail.map((product, index) => {
                const tint = FILE_TINTS[product.fileType] ?? "bg-lilac";
                const tiltClass = index % 2 === 0 ? "-rotate-1" : "rotate-1";

                return (
                  <Link
                    key={`top-${product._id}-${index}`}
                    href={ROUTES.productDetails(product.slug)}
                    className={`group snap-start w-[240px] sm:w-[276px] shrink-0 bg-snow border border-fog rounded-card p-3 shadow-sm flex flex-col gap-2.5 transition-transform duration-micro hover:rotate-0 hover:-translate-y-1 ${tiltClass}`}
                  >
                    <div
                      className={`relative w-full h-32 rounded-thumb ${tint} border border-fog overflow-hidden`}
                    >
                      <Image
                        src={product.thumbnailUrl}
                        alt={product.title}
                        fill
                        sizes="276px"
                        className="object-cover transition-transform duration-standard group-hover:scale-105"
                      />
                      <span className="absolute top-2.5 left-2.5 inline-flex items-center h-6 px-2.5 rounded-full bg-snow/95 border border-fog font-label text-label-sm text-midnight">
                        {product.fileType}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2 px-1">
                      <span className="font-label text-label-md text-midnight truncate group-hover:text-iris transition-colors">
                        {product.title}
                      </span>
                      <span className="font-price font-bold text-label-md text-midnight tabular-nums shrink-0">
                        {formatPaisa(product.discountPrice ?? product.price)}
                      </span>
                    </div>
                  </Link>
                );
              })}
            </VelocityMarquee>
          </motion.div>

          <motion.div
            style={
              canUseDesktopMotion
                ? { x: bottomRailShiftX, y: railShiftY }
                : undefined
            }
          >
            <VelocityMarquee direction="right" durationSeconds={46}>
              {bottomRail.map((product, index) => {
                const tint = FILE_TINTS[product.fileType] ?? "bg-mint";
                const tiltClass = index % 2 === 0 ? "rotate-1" : "-rotate-1";

                return (
                  <Link
                    key={`bot-${product._id}-${index}`}
                    href={ROUTES.productDetails(product.slug)}
                    className={`group snap-start w-[240px] sm:w-[276px] shrink-0 bg-snow border border-fog rounded-card p-3 shadow-sm flex flex-col gap-2.5 transition-transform duration-micro hover:rotate-0 hover:-translate-y-1 ${tiltClass}`}
                  >
                    <div
                      className={`relative w-full h-32 rounded-thumb ${tint} border border-fog overflow-hidden`}
                    >
                      <Image
                        src={product.thumbnailUrl}
                        alt={product.title}
                        fill
                        sizes="276px"
                        className="object-cover transition-transform duration-standard group-hover:scale-105"
                      />
                      <span className="absolute top-2.5 left-2.5 inline-flex items-center h-6 px-2.5 rounded-full bg-midnight text-snow font-label text-label-sm">
                        {product.fileType}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2 px-1">
                      <span className="font-label text-label-md text-midnight truncate group-hover:text-iris transition-colors">
                        {product.title}
                      </span>
                      <span className="font-price font-bold text-label-md text-midnight tabular-nums shrink-0">
                        {formatPaisa(product.discountPrice ?? product.price)}
                      </span>
                    </div>
                  </Link>
                );
              })}
            </VelocityMarquee>
          </motion.div>
        </div>
      ) : null}
    </section>
  );
}