"use client";

import {
  ArrowRight,
  Check,
  Clock,
  Image as ImageIcon,
  Star,
  User,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import type { DigitalFileType } from "@/constants/domain";
import { formatPaisa } from "@/lib/format";
import Image from "next/image";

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

interface ProductPreviewSidebarProps {
  title: string;
  shortDescription: string;
  categoryName: string;
  sellerName: string;
  thumbnailUrl: string;
  fileType: DigitalFileType;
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
  fileType,
  pricePaisa,
  discountPricePaisa,
  hasFile,
}: ProductPreviewSidebarProps) {
  const tintClass = FILE_TYPE_TINTS[fileType] ?? "bg-lilac";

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

        <article className="bg-snow border border-fog rounded-card p-4 shadow-[0_1px_2px_rgba(11,18,32,0.06)] flex flex-col gap-3.5">
          {/* Thumbnail */}
          <div
            className={`relative w-full aspect-[4/3] rounded-thumb ${tintClass} border border-fog overflow-hidden flex items-center justify-center`}
          >
            {thumbnailUrl ? (
               
              <Image
                src={thumbnailUrl}
                alt="Product card preview"
                fill
                sizes="(max-width: 1023px) 100vw, 360px"
                className="object-cover"
              />
            ) : (
              <div className="flex flex-col items-center gap-1.5 text-slate">
                <ImageIcon size={24} strokeWidth={1.75} aria-hidden="true" />
                <span className="text-xs font-medium">Upload thumbnail</span>
              </div>
            )}

            <span className="absolute top-3 left-3 inline-flex items-center min-h-6 px-2.5 py-0.5 rounded-full bg-midnight text-snow font-label text-label-sm">
              {fileType}
            </span>

            <div
              className="absolute top-0 right-0 flex flex-col items-end pointer-events-none"
              aria-hidden="true"
            >
              <div className="flex">
                <span className="w-2 h-2 bg-snow" />
                <span className="w-2 h-2 bg-snow" />
                <span className="w-2 h-2 bg-snow" />
              </div>
              <div className="flex">
                <span className="w-2 h-2 bg-snow" />
                <span className="w-2 h-2 bg-snow" />
              </div>
              <div className="flex">
                <span className="w-2 h-2 bg-snow" />
              </div>
            </div>
          </div>

          {/* Category + Rating */}
          <div className="flex items-center justify-between gap-2">
            {categoryName ? (
              <span
                className={`inline-flex items-center min-h-6 px-3 py-0.5 rounded-full ${tintClass} text-midnight font-label text-label-sm truncate`}
              >
                {categoryName}
              </span>
            ) : (
              <span className="h-6" />
            )}

            <div className="inline-flex items-center gap-1 font-label text-label-sm text-midnight shrink-0">
              <Star
                size={15}
                strokeWidth={1.75}
                className="text-amber fill-amber"
                aria-hidden="true"
              />
              <span>New</span>
            </div>
          </div>

          {/* Title & Description */}
          <div className="flex flex-col gap-1">
            <h4 className="font-display font-semibold text-[18px] leading-snug text-midnight line-clamp-2">
              {title.trim() || "Untitled digital product"}
            </h4>
            <p className="font-body text-body-sm text-slate line-clamp-2">
              {shortDescription.trim() ||
                "Your short product pitch will appear here."}
            </p>
          </div>

          {/* Seller */}
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-lilac border border-fog text-iris inline-flex items-center justify-center shrink-0">
              <User size={13} strokeWidth={1.75} aria-hidden="true" />
            </span>
            <span className="font-body text-body-sm text-slate truncate">
              {sellerName}
            </span>
          </div>

          {/* Price & CTA */}
          <div className="flex flex-col gap-3 pt-2.5 border-t border-fog">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-baseline gap-2">
                <span className="font-price font-extrabold text-[22px] leading-tight text-midnight tabular-nums">
                  {hasValidDiscount
                    ? formatPaisa(discountPricePaisa)
                    : formatPaisa(pricePaisa)}
                </span>
                {hasValidDiscount ? (
                  <span className="font-price font-medium text-body-sm text-slate line-through tabular-nums">
                    {formatPaisa(pricePaisa)}
                  </span>
                ) : null}
              </div>

              {discountPercent > 0 ? (
                <span className="inline-flex items-center min-h-6 px-2.5 py-0.5 rounded-full bg-volt text-on-volt font-label text-label-sm tabular-nums">
                  -{discountPercent}%
                </span>
              ) : null}
            </div>

            <span className="w-full min-h-[42px] px-5 rounded-full bg-snow border border-fog text-midnight font-label text-label-md inline-flex items-center justify-center gap-2">
              <span>View Details</span>
              <ArrowRight size={16} strokeWidth={1.75} aria-hidden="true" />
            </span>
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