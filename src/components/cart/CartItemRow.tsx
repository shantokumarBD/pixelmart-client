"use client";

import Link from "next/link";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { DigitalFileType } from "@/constants/domain";
import { formatPaisa } from "@/lib/format";
import type { CartItem } from "@/validations/order";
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

interface CartItemRowProps {
  item: CartItem;
  onRemove: (productId: string) => void;
  onNavigate: () => void;
}

export function CartItemRow({ item, onRemove, onNavigate }: CartItemRowProps) {
  const tintClass = FILE_TYPE_TINTS[item.fileType] ?? "bg-lilac";
  const hasDiscount = item.unitPrice < item.regularPrice;

  return (
    <article className="flex items-start gap-3 md:gap-3.5 pb-3 md:pb-4 border-b border-fog last:border-b-0">
      {/* Thumbnail with Pixel-Step Corner */}
      <Link
        href={`/products/${item.slug}`}
        onClick={onNavigate}
        className={`relative w-14 h-14 md:w-[72px] md:h-[72px] rounded-thumb ${tintClass} border border-fog shrink-0 overflow-hidden`}
      >
        { }
        <Image
          src={item.thumbnailUrl}
          alt={item.title}
          fill
          sizes="(max-width: 767px) 56px, 72px"
          className="object-cover"
        />
        <div
          className="absolute top-0 right-0 flex flex-col items-end pointer-events-none"
          aria-hidden="true"
        >
          <div className="flex">
            <span className="w-1.5 h-1.5 bg-snow" />
            <span className="w-1.5 h-1.5 bg-snow" />
          </div>
          <div className="flex">
            <span className="w-1.5 h-1.5 bg-snow" />
          </div>
        </div>
      </Link>

      <div className="flex-1 min-w-0 flex flex-col gap-0.5 md:gap-1">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h3 className="font-label text-label-md text-midnight leading-snug line-clamp-2">
              <Link
                href={`/products/${item.slug}`}
                onClick={onNavigate}
                className="hover:text-iris transition-colors duration-micro"
              >
                {item.title}
              </Link>
            </h3>
            <span className="font-caption text-caption text-slate truncate block">
              by {item.sellerName}
            </span>
          </div>

          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={`Remove ${item.title}`}
            onClick={() => onRemove(item.productId)}
            className="w-11 h-11 md:w-8 md:h-8 -mt-1 -mr-2 md:-mr-1 text-slate hover:text-error hover:bg-error-tint shrink-0"
          >
            <Trash2 size={17} strokeWidth={1.75} aria-hidden="true" />
          </Button>
        </div>

        <div className="flex items-center justify-between pt-1">
          <span
            className={`inline-flex items-center h-5 md:h-6 px-2 md:px-2.5 rounded-full ${tintClass} border border-fog font-label text-label-sm text-midnight`}
          >
            {item.fileType}
          </span>

          <div className="inline-flex items-baseline gap-1.5">
            {hasDiscount ? (
              <span className="font-price text-caption text-slate line-through tabular-nums">
                {formatPaisa(item.regularPrice)}
              </span>
            ) : null}
            <span className="font-price text-price-md text-midnight tabular-nums">
              {formatPaisa(item.unitPrice)}
            </span>
          </div>
        </div>
      </div>
    </article>
  );
}