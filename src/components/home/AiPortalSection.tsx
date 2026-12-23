"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Sparkles, Zap } from "lucide-react";

import { CurtainPortal } from "@/components/motion/CurtainPortal";
import { MagneticButton } from "@/components/motion/MagneticButton";
import { Button } from "@/components/ui/button";
import type { CategoryItem, PublicProduct } from "@/lib/api/catalog";
import { formatPaisa } from "@/lib/format";
import { cn } from "@/lib/utils";

interface AiPortalSectionProps {
  products: PublicProduct[];
  categories: CategoryItem[];
  totalProducts?: number;
}

interface FilterPreset {
  id: string;
  label: string;
  categoryName?: string;
}

export function AiPortalSection({
  products,
  categories,
  totalProducts,
}: AiPortalSectionProps) {
  const presets: FilterPreset[] = (() => {
    const base: FilterPreset[] = [{ id: "all", label: "Top rated kits" }];

    for (const cat of categories) {
      if (base.length >= 3) break;
      const hasProducts = products.some(
        (p) => p.categoryName.toLowerCase() === cat.name.toLowerCase()
      );
      if (hasProducts) {
        base.push({
          id: cat._id,
          label: cat.name,
          categoryName: cat.name,
        });
      }
    }

    if (base.length < 3) {
      const seenNames = new Set(
        base.map((b) => b.categoryName?.toLowerCase()).filter(Boolean)
      );
      for (const product of products) {
        if (base.length >= 3) break;
        const key = product.categoryName.toLowerCase();
        if (!seenNames.has(key)) {
          seenNames.add(key);
          base.push({
            id: product.categoryId,
            label: product.categoryName,
            categoryName: product.categoryName,
          });
        }
      }
    }

    return base;
  })();

  const [activePresetId, setActivePresetId] = useState<string>(
    presets[0]?.id ?? "all"
  );

  const activePreset =
    presets.find((preset) => preset.id === activePresetId) ?? presets[0];

  const matchedProducts = (
    activePreset?.categoryName
      ? products.filter(
          (p) =>
            p.categoryName.toLowerCase() ===
            activePreset.categoryName?.toLowerCase()
        )
      : products
  ).slice(0, 2);

  function handleOpenFloatingAi() {
    const trigger = document.querySelector<HTMLButtonElement>(
      '[aria-label="Toggle PixelMart AI Assistant"]'
    );

    if (trigger) {
      const isExpanded = trigger.getAttribute("aria-expanded") === "true";
      if (!isExpanded) {
        trigger.click();
      } else {
        const input = document.querySelector<HTMLInputElement>(
          '[aria-label="Ask PixelMart AI Assistant"]'
        );
        input?.focus();
      }
    }
  }

  const assetCountLabel = `${totalProducts ?? products.length} curated digital ${
    (totalProducts ?? products.length) === 1 ? "asset" : "assets"
  } indexed for instant stack matching`;

  return (
    <section
      aria-labelledby="ai-portal-heading"
      className="py-12 md:py-16 px-4 sm:px-6 lg:px-8"
    >
      <div className="mx-auto max-w-[1280px] bg-chalk border border-fog rounded-card px-5 py-10 sm:p-10">
        <div className="flex flex-col items-center text-center gap-2 mb-6 lg:mb-8">
          <div className="inline-flex items-center gap-2">
            <span className="w-2 h-2 bg-volt shrink-0" aria-hidden="true" />
            <span className="font-eyebrow text-eyebrow uppercase text-midnight">
              AI Asset Finder
            </span>
          </div>
          <h2
            id="ai-portal-heading"
            className="font-h2 text-2xl sm:text-h2 text-midnight"
          >
            Ship your next project twice as fast
          </h2>
        </div>

        <CurtainPortal leftWord="CRAFT" rightWord="FASTER">
          <div
            className="w-full max-w-[820px] mx-auto bg-midnight text-snow rounded-card p-5 sm:p-8 border border-snow/10 shadow-[0_24px_48px_-16px_rgba(11,18,32,0.35)]"
            style={{
              backgroundImage:
                "radial-gradient(circle at 18% 18%, rgba(200, 242, 61, 0.24), transparent 52%), radial-gradient(circle at 85% 82%, rgba(230, 225, 255, 0.20), transparent 52%)",
            }}
          >
            <div className="flex flex-col gap-5 sm:gap-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 h-7 px-3 rounded-pill bg-volt/15 border border-volt/40 text-volt font-label text-label-sm">
                  <Sparkles className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                  <span>PixelMart AI Matcher</span>
                </span>
                <span className="font-caption text-caption text-fog/80">
                  Instant bundle &amp; license matching
                </span>
              </div>

              <div className="flex flex-wrap gap-2">
                {presets.map((preset) => {
                  const isActive = preset.id === activePreset?.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => setActivePresetId(preset.id)}
                      aria-pressed={isActive}
                      className={cn(
                        "inline-flex items-center gap-1.5 h-9 px-4 rounded-pill font-label text-label-sm transition-all cursor-pointer",
                        isActive
                          ? "bg-volt text-on-volt shadow-[0_0_16px_rgba(200,242,61,0.45)]"
                          : "bg-snow/10 border border-snow/20 text-snow hover:bg-snow/15"
                      )}
                    >
                      {isActive ? (
                        <Zap className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
                      ) : null}
                      <span>{preset.label}</span>
                    </button>
                  );
                })}
              </div>

              {matchedProducts.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                  {matchedProducts.map((product) => {
                    const effectivePrice = product.discountPrice ?? product.price;
                    return (
                      <Link
                        key={product._id}
                        href={`/products/${product.slug}`}
                        className="group bg-snow/5 hover:bg-snow/10 border border-snow/15 hover:border-volt/50 rounded-card p-3.5 sm:p-4 flex items-center gap-3.5 transition-all"
                      >
                        <div className="relative w-14 h-12 sm:w-16 sm:h-14 rounded-thumb overflow-hidden bg-lilac shrink-0 border border-snow/10">
                          <Image
                            src={product.thumbnailUrl}
                            alt={product.title}
                            fill
                            sizes="64px"
                            className="object-cover"
                          />
                        </div>
                        <div className="min-w-0 flex flex-col gap-1">
                          <div className="flex items-center gap-2">
                            <span className="inline-flex items-center h-5 px-2 rounded-pill bg-volt text-on-volt font-label text-[10px]">
                              {product.fileType}
                            </span>
                            <span className="font-caption text-caption text-fog/80 truncate">
                              {product.categoryName}
                            </span>
                          </div>
                          <h3 className="font-h4 text-sm sm:text-h4 text-snow truncate group-hover:text-volt transition-colors">
                            {product.title}
                          </h3>
                          <span className="font-price text-price-md text-volt font-extrabold tabular-nums">
                            {formatPaisa(effectivePrice)}
                          </span>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              ) : (
                <div className="bg-snow/5 border border-snow/15 rounded-card p-4 font-body-sm text-body-sm text-fog/80">
                  Ask our assistant to search live catalog specs, compare formats,
                  or build a cart in seconds.
                </div>
              )}

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-1">
                <span className="font-body-sm text-body-sm text-fog/80">
                  {assetCountLabel}
                </span>

                <MagneticButton maxPullPx={6} className="w-full sm:w-auto">
                  <Button
                    type="button"
                    onClick={handleOpenFloatingAi}
                    className="w-full sm:w-auto rounded-pill h-11 px-6 bg-volt text-on-volt hover:bg-volt/90 font-label text-label-md inline-flex items-center justify-center gap-2"
                  >
                    <Sparkles className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                    <span>Ask PixelMart AI</span>
                  </Button>
                </MagneticButton>
              </div>
            </div>
          </div>
        </CurtainPortal>
      </div>
    </section>
  );
}