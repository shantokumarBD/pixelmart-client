import Link from "next/link";
import { ArrowRight, FolderOpen } from "lucide-react";
import { ROUTES } from "@/constants/domain";
import type { CategoryItem } from "@/lib/api/catalog";

const BENTO_TINTS = [
  "bg-lilac",
  "bg-mint",
  "bg-sky",
  "bg-peach",
  "bg-rose",
  "bg-butter",
  "bg-aqua",
  "bg-snow",
] as const;

export function CategoriesBentoSection({
  categories,
}: {
  categories: CategoryItem[];
}) {
  if (categories.length === 0) return null;

  return (
    <section
      aria-label="Browse by asset type"
      className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 py-10 flex flex-col gap-6"
    >
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex flex-col gap-1">
          <span className="font-heading text-eyebrow uppercase text-slate">
            Categories
          </span>
          <h2 className="font-heading text-h2 text-midnight">
            Browse by asset type
          </h2>
        </div>

        <Link
          href={ROUTES.explore}
          className="text-sm font-semibold text-iris hover:underline inline-flex items-center gap-1"
        >
          <span>All categories</span>
          <ArrowRight size={15} strokeWidth={1.75} aria-hidden="true" />
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {categories.slice(0, 8).map((cat, idx) => {
          const isFeaturedTile = idx === 0;
          const tint = BENTO_TINTS[idx % BENTO_TINTS.length];

          return (
            <Link
              key={cat._id}
              href={`${ROUTES.explore}?category=${encodeURIComponent(cat._id)}`}
              className={`group rounded-card border border-fog p-5 flex flex-col justify-between gap-4 transition-all hover:-translate-y-1 hover:border-midnight/30 ${tint} ${
                isFeaturedTile ? "sm:col-span-2" : ""
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <span className="w-10 h-10 rounded-input bg-snow border border-fog text-midnight inline-flex items-center justify-center shrink-0">
                  <FolderOpen size={18} strokeWidth={1.75} aria-hidden="true" />
                </span>
                <ArrowRight
                  size={17}
                  strokeWidth={1.75}
                  className="text-midnight/60 group-hover:translate-x-1 transition-transform"
                  aria-hidden="true"
                />
              </div>

              <div className="flex flex-col gap-1">
                <h3 className="font-heading text-h4 text-midnight">
                  {cat.name}
                </h3>
                {cat.description ? (
                  <p className="text-xs sm:text-sm text-midnight/75 line-clamp-2">
                    {cat.description}
                  </p>
                ) : null}
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}