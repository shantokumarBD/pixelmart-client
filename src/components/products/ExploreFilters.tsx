"use client";

import { SlidersHorizontal, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DIGITAL_FILE_TYPES } from "@/constants/domain";
import type { CategoryItem } from "@/lib/api/catalog";

interface ExploreFiltersProps {
  categories: CategoryItem[];
  selectedCategory: string;
  minBdt: string;
  maxBdt: string;
  selectedRating: string;
  selectedFileType: string;
  onUpdate: (patch: Record<string, string>) => void;
  onReset: () => void;
}

const DOT_COLORS = [
  "bg-lilac",
  "bg-mint",
  "bg-sky",
  "bg-peach",
  "bg-rose",
  "bg-butter",
  "bg-aqua",
  "bg-volt",
] as const;

const RATING_OPTIONS = [4, 3, 2] as const;

export function ExploreFilters({
  categories,
  selectedCategory,
  minBdt,
  maxBdt,
  selectedRating,
  selectedFileType,
  onUpdate,
  onReset,
}: ExploreFiltersProps) {
  function handlePriceSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const min = String(formData.get("minBdt") ?? "").trim();
    const max = String(formData.get("maxBdt") ?? "").trim();
    onUpdate({ minPrice: min, maxPrice: max });
  }

  return (
    <div className="bg-snow border border-fog rounded-card p-5 shadow-[0_1px_2px_rgba(11,18,32,0.06)] flex flex-col gap-5">
      <div className="flex items-center justify-between pb-3 border-b border-fog">
        <div className="inline-flex items-center gap-2">
          <SlidersHorizontal size={18} strokeWidth={1.75} className="text-midnight" aria-hidden="true" />
          <h2 className="font-h4 text-h4 text-midnight">Filters</h2>
        </div>
        <button
          type="button"
          onClick={onReset}
          className="font-label text-label-sm text-iris hover:underline min-h-9 lg:min-h-0 px-1.5 lg:px-0 cursor-pointer"
        >
          Reset all
        </button>
      </div>

      {/* Category Filter */}
      <details open className="border-b border-fog pb-4">
        <summary className="cursor-pointer list-none py-1 font-label text-label-md text-midnight">
          Category
        </summary>
        <div className="flex flex-col gap-1.5 pt-3">
          {categories.map((cat, index) => {
            const isSelected =
              selectedCategory === cat.slug || selectedCategory === cat._id;
            const dotClass = DOT_COLORS[index % DOT_COLORS.length];

            return (
              <button
                key={cat._id}
                type="button"
                onClick={() =>
                  onUpdate({ category: isSelected ? "" : cat.slug })
                }
                className={`flex items-center justify-between gap-2 px-2.5 py-2 lg:py-1.5 min-h-9 lg:min-h-0 rounded-input text-left text-body-sm transition-colors duration-micro cursor-pointer ${
                  isSelected
                    ? "bg-volt/40 font-semibold text-midnight"
                    : "text-midnight hover:bg-chalk"
                }`}
              >
                <span className="inline-flex items-center gap-2.5 min-w-0">
                  <span
                    className={`w-2.5 h-2.5 rounded-full ${dotClass} border border-fog shrink-0`}
                    aria-hidden="true"
                  />
                  <span className="truncate">{cat.name}</span>
                </span>
              </button>
            );
          })}
        </div>
      </details>

      {/* Price Range (BDT) */}
      <details open className="border-b border-fog pb-4">
        <summary className="cursor-pointer list-none py-1 font-label text-label-md text-midnight">
          Price range (৳)
        </summary>
        <form onSubmit={handlePriceSubmit} className="flex flex-col gap-2.5 pt-3">
          <div className="grid grid-cols-2 gap-2.5">
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 font-price text-body-sm text-slate pointer-events-none">
                ৳
              </span>
              <Input
                key={`min-${minBdt}`}
                name="minBdt"
                type="number"
                min={0}
                defaultValue={minBdt}
                placeholder="Min"
                aria-label="Minimum price in BDT"
                className="h-10 bg-chalk pl-7 pr-2 font-price tabular-nums"
              />
            </div>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 font-price text-body-sm text-slate pointer-events-none">
                ৳
              </span>
              <Input
                key={`max-${maxBdt}`}
                name="maxBdt"
                type="number"
                min={0}
                defaultValue={maxBdt}
                placeholder="Max"
                aria-label="Maximum price in BDT"
                className="h-10 bg-chalk pl-7 pr-2 font-price tabular-nums"
              />
            </div>
          </div>

          <Button type="submit" variant="outline" size="sm" className="w-full h-9 lg:h-8">
            Apply price
          </Button>
        </form>
      </details>

      {/* Rating Filter */}
      <details open className="border-b border-fog pb-4">
        <summary className="cursor-pointer list-none py-1 font-label text-label-md text-midnight">
          Rating
        </summary>
        <div className="flex flex-col gap-1.5 pt-3">
          {RATING_OPTIONS.map((stars) => {
            const isSelected = selectedRating === String(stars);

            return (
              <button
                key={stars}
                type="button"
                onClick={() =>
                  onUpdate({ rating: isSelected ? "" : String(stars) })
                }
                className={`flex items-center gap-2 px-2.5 py-2 lg:py-1.5 min-h-9 lg:min-h-0 rounded-input text-left text-body-sm transition-colors duration-micro cursor-pointer ${
                  isSelected
                    ? "bg-volt/40 font-semibold text-midnight"
                    : "text-midnight hover:bg-chalk"
                }`}
              >
                <span className="inline-flex items-center gap-0.5 text-amber" aria-hidden="true">
                  {Array.from({ length: stars }).map((_, idx) => (
                    <Star key={idx} size={14} strokeWidth={1.75} className="fill-amber" />
                  ))}
                </span>
                <span>{stars} stars &amp; up</span>
              </button>
            );
          })}
        </div>
      </details>

      {/* File Type Filter */}
      <details open>
        <summary className="cursor-pointer list-none py-1 font-label text-label-md text-midnight">
          File type
        </summary>
        <div className="flex flex-wrap gap-2 lg:gap-1.5 pt-3">
          {DIGITAL_FILE_TYPES.map((type) => {
            const isSelected = selectedFileType === type;

            return (
              <button
                key={type}
                type="button"
                aria-pressed={isSelected}
                onClick={() =>
                  onUpdate({ fileType: isSelected ? "" : type })
                }
                className={`inline-flex items-center min-h-9 lg:min-h-7 h-auto px-3 lg:px-2.5 rounded-full border font-label text-label-sm transition-colors duration-micro cursor-pointer ${
                  isSelected
                    ? "bg-volt border-midnight/20 text-on-volt"
                    : "bg-chalk border-fog text-midnight hover:bg-fog"
                }`}
              >
                {type}
              </button>
            );
          })}
        </div>
      </details>
    </div>
  );
}