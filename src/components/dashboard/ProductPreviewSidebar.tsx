"use client";

import { Check, Clock, Image as ImageIcon, Star } from "lucide-react";
import { Card } from "@/components/ui/card";
import { formatPaisa } from "@/lib/format";

interface ProductPreviewSidebarProps {
  title: string;
  shortDescription: string;
  categoryName: string;
  sellerName: string;
  thumbnailUrl: string;
  pricePaisa: number;
  discountPricePaisa: number | null;
  hasFile: boolean;
}

export function ProductPreviewSidebar({
  title,
  shortDescription,
  categoryName,
  sellerName,
  thumbnailUrl,
  pricePaisa,
  discountPricePaisa,
  hasFile,
}: ProductPreviewSidebarProps) {
  const hasValidDiscount =
    discountPricePaisa !== null &&
    discountPricePaisa >= 10000 &&
    discountPricePaisa < pricePaisa;

  const discountPercent = hasValidDiscount
    ? Math.round(((pricePaisa - discountPricePaisa) / pricePaisa) * 100)
    : 0;

  const checklist = [
    { label: "Name", done: title.trim().length >= 3 },
    { label: "Category", done: Boolean(categoryName) },
    { label: "Thumbnail", done: Boolean(thumbnailUrl) },
    { label: "File", done: hasFile },
    { label: "Price", done: pricePaisa >= 10000 },
  ];

  const completedCount = checklist.filter((item) => item.done).length;

  return (
    <aside
      aria-label="Live preview and submission checklist"
      className="w-full lg:w-[360px] shrink-0 lg:sticky lg:top-24 flex flex-col gap-5"
    >
      {/* Live ProductCard Preview */}
      <Card className="p-5 gap-4 shadow-[0_4px_20px_-8px_rgba(11,18,32,0.06)]">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-heading text-h4 text-midnight">Live preview</h3>
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-sky text-midnight text-xs font-medium">
            ProductCard
          </span>
        </div>

        <article className="bg-snow border border-fog rounded-card p-3.5 shadow-[0_8px_24px_-10px_rgba(11,18,32,0.08)] flex flex-col gap-3.5">
          <div className="relative rounded-thumb overflow-hidden bg-chalk aspect-[4/3] flex items-center justify-center">
            {thumbnailUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={thumbnailUrl}
                alt="Product card preview"
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="flex flex-col items-center gap-1.5 text-slate">
                <ImageIcon size={24} strokeWidth={1.75} aria-hidden="true" />
                <span className="text-xs font-medium">Upload thumbnail</span>
              </div>
            )}

            <div
              className="absolute top-0 right-0 pointer-events-none"
              aria-hidden="true"
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                <rect x="8" y="0" width="8" height="8" fill="#FFFFFF" />
                <rect x="16" y="0" width="8" height="8" fill="#FFFFFF" />
                <rect x="16" y="8" width="8" height="8" fill="#C8F23D" />
              </svg>
            </div>

            {categoryName ? (
              <span className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-full bg-lilac text-midnight text-xs font-semibold">
                {categoryName}
              </span>
            ) : null}

            {discountPercent > 0 ? (
              <span className="absolute bottom-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-volt text-midnight text-xs font-semibold tabular-nums">
                -{discountPercent}%
              </span>
            ) : null}
          </div>

          <div className="flex flex-col gap-2 px-0.5">
            <h4 className="font-heading text-h4 text-midnight leading-snug line-clamp-2">
              {title.trim() || "Untitled digital product"}
            </h4>
            <p className="text-xs text-slate line-clamp-2">
              {shortDescription.trim() ||
                "Your short product pitch will appear here."}
            </p>

            <div className="flex items-center justify-between gap-2 pt-1">
              <span className="text-xs text-slate truncate">{sellerName}</span>
              <div className="flex items-center gap-1 shrink-0">
                <Star
                  size={14}
                  className="text-amber fill-amber"
                  aria-hidden="true"
                />
                <span className="text-xs text-midnight font-semibold">New</span>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 pt-2 border-t border-fog">
              <div className="flex items-baseline gap-2">
                <span className="text-base font-extrabold text-midnight tabular-nums">
                  {hasValidDiscount
                    ? formatPaisa(discountPricePaisa)
                    : formatPaisa(pricePaisa)}
                </span>
                {hasValidDiscount ? (
                  <span className="text-xs text-slate line-through tabular-nums">
                    {formatPaisa(pricePaisa)}
                  </span>
                ) : null}
              </div>
              <span className="h-8 px-3.5 rounded-full bg-midnight text-snow text-xs font-semibold inline-flex items-center">
                Add to cart
              </span>
            </div>
          </div>
        </article>
      </Card>

      {/* Checklist */}
      <Card className="p-5 gap-3.5 shadow-[0_4px_20px_-8px_rgba(11,18,32,0.06)]">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-heading text-h4 text-midnight">Checklist</h3>
          <span
            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold tabular-nums ${
              completedCount === 5
                ? "bg-mint text-midnight"
                : "bg-chalk border border-fog text-slate"
            }`}
          >
            {completedCount} / 5 ready
          </span>
        </div>

        <ul className="flex flex-col gap-2">
          {checklist.map((item) => (
            <li
              key={item.label}
              className="flex items-center justify-between gap-2 p-2.5 rounded-input bg-chalk"
            >
              <div className="flex items-center gap-2.5">
                <span
                  className={`w-6 h-6 rounded-full inline-flex items-center justify-center shrink-0 ${
                    item.done
                      ? "bg-success-tint text-success"
                      : "bg-snow border border-fog text-slate"
                  }`}
                >
                  <Check size={14} strokeWidth={2} aria-hidden="true" />
                </span>
                <span className="text-xs font-semibold text-midnight">
                  {item.label}
                </span>
              </div>
              <span
                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium ${
                  item.done
                    ? "bg-mint text-midnight"
                    : "bg-snow border border-fog text-slate"
                }`}
              >
                {item.done ? "Complete" : "Pending"}
              </span>
            </li>
          ))}
        </ul>
      </Card>

      {/* Pending Review Note */}
      <Card className="p-5 gap-3 flex-row items-start shadow-[0_4px_20px_-8px_rgba(11,18,32,0.06)]">
        <span className="w-9 h-9 rounded-full bg-butter text-midnight inline-flex items-center justify-center shrink-0">
          <Clock size={18} strokeWidth={1.75} aria-hidden="true" />
        </span>
        <div className="flex flex-col gap-2">
          <p className="text-xs text-midnight leading-snug">
            New products are reviewed by an admin before going live.
          </p>
          <span className="inline-flex items-center self-start px-2.5 py-0.5 rounded-full bg-butter text-midnight text-xs font-semibold">
            Status: Pending
          </span>
        </div>
      </Card>
    </aside>
  );
}