import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { ROUTES } from "@/constants/domain";
import type { CategoryItem, PublicProduct } from "@/lib/api/catalog";
import { formatPaisa } from "@/lib/format";

const CHIP_TINTS = [
  "bg-lilac",
  "bg-mint",
  "bg-sky",
  "bg-peach",
  "bg-rose",
  "bg-butter",
  "bg-aqua",
] as const;

interface HeroSectionProps {
  categories: CategoryItem[];
  previewProducts: PublicProduct[];
}

export function HeroSection({
  categories,
  previewProducts,
}: HeroSectionProps) {
  return (
    <section className="w-full pt-10 sm:pt-14 pb-10 flex flex-col items-center">
      <div className="max-w-[1040px] w-full mx-auto px-4 sm:px-6 flex flex-col items-center text-center">
        {/* Eyebrow */}
        <div className="inline-flex items-center gap-2.5 mb-4">
          <span className="w-2 h-2 bg-volt shrink-0" aria-hidden="true" />
          <span className="font-heading text-eyebrow uppercase text-midnight">
            Made by independent creators
          </span>
        </div>

        {/* Display Headline with Volt Highlighter Stroke */}
        <h1 className="font-heading font-bold text-4xl sm:text-6xl lg:text-[68px] lg:leading-[1.1] tracking-tight text-midnight mb-5">
          Find the asset that
          <br />
          <span className="relative inline-block px-1.5">
            <span className="relative z-10">finishes</span>
            <span
              className="absolute left-0 right-0 bottom-1.5 h-3.5 sm:h-4 bg-volt rounded-sm -rotate-1 z-0"
              aria-hidden="true"
            />
          </span>{" "}
          your project
        </h1>

        <p className="text-base sm:text-lg text-slate max-w-2xl mb-8 leading-relaxed">
          Curated UI kits, production website templates, clean source code, and studio graphics crafted by independent makers priced in ৳ BDT.
        </p>

        {/* Search Pill (Plain GET form to /explore-products) */}
        <form
          action={ROUTES.explore}
          method="GET"
          className="w-full max-w-[780px] bg-snow border border-fog rounded-full p-2 pl-3 flex flex-col sm:flex-row items-stretch sm:items-center gap-2 shadow-[0_12px_32px_-12px_rgba(11,18,32,0.14)] mb-5"
        >
          <label htmlFor="hero-category" className="sr-only">
            Asset category
          </label>
          <select
            id="hero-category"
            name="category"
            className="h-11 sm:h-12 pl-3.5 pr-8 rounded-full bg-chalk border border-fog text-sm font-semibold text-midnight focus:outline-none focus:ring-2 focus:ring-iris shrink-0"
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
            placeholder="Search UI kits, templates, source code..."
            className="flex-1 h-11 sm:h-12 bg-transparent border-0 text-sm sm:text-base text-midnight placeholder:text-slate focus:outline-none px-2.5"
          />

          <button
            type="submit"
            aria-label="Search PixelMart"
            className="h-11 sm:h-12 sm:w-12 px-5 sm:px-0 rounded-full bg-volt text-midnight inline-flex items-center justify-center gap-1.5 font-semibold text-sm shrink-0 hover:brightness-95 transition-all cursor-pointer"
          >
            <span className="sm:hidden">Search</span>
            <ArrowRight size={20} strokeWidth={2} aria-hidden="true" />
          </button>
        </form>

        {/* Dynamic Category Quick Chips */}
        {categories.length > 0 ? (
          <div className="flex flex-wrap items-center justify-center gap-2 mb-7">
            {categories.slice(0, 7).map((cat, idx) => (
              <Link
                key={cat._id}
                href={`${ROUTES.explore}?category=${encodeURIComponent(cat._id)}`}
                className={`inline-flex items-center h-8 px-3.5 rounded-full ${CHIP_TINTS[idx % CHIP_TINTS.length]} border border-fog text-xs font-semibold text-midnight hover:-translate-y-0.5 transition-transform`}
              >
                {cat.name}
              </Link>
            ))}
          </div>
        ) : null}

        {/* CTAs */}
        <div className="flex flex-wrap items-center justify-center gap-4">
          <Link
            href={ROUTES.explore}
            className={buttonVariants({ variant: "default", size: "lg" })}
          >
            <span>Explore Products</span>
            <ArrowUpRight size={18} strokeWidth={2} aria-hidden="true" />
          </Link>

          <Link
            href={ROUTES.becomeSeller}
            className="inline-flex items-center gap-1.5 font-semibold text-sm text-iris hover:underline px-2 py-2"
          >
            <span>Become a Seller</span>
            <ArrowRight size={16} strokeWidth={2} aria-hidden="true" />
          </Link>
        </div>
      </div>

      {/* Live Preview Strip (Shown when approved products exist) */}
      {previewProducts.length > 0 ? (
        <div className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 mt-10">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5">
            {previewProducts.slice(0, 4).map((product) => (
              <Link
                key={product._id}
                href={ROUTES.productDetails(product.slug)}
                className="group bg-snow border border-fog rounded-card p-2.5 flex items-center gap-3 hover:border-midnight/30 transition-colors"
              >
                <Image
                  src={product.thumbnailUrl}
                  alt={product.title}
                  width={56}
                  height={44}
                  className="w-14 h-11 rounded-input object-cover border border-fog bg-chalk shrink-0"
                />
                <div className="min-w-0 flex flex-col">
                  <span className="text-xs font-semibold text-midnight truncate group-hover:text-iris">
                    {product.title}
                  </span>
                  <span className="text-xs font-bold text-slate tabular-nums">
                    {formatPaisa(product.discountPrice ?? product.price)}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      ) : null}
    </section>
  );
}