"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Image from "next/image";

interface ProductGalleryProps {
  title: string;
  thumbnailUrl: string;
  previewUrls: string[];
  fileType: string;
}

export function ProductGallery({
  title,
  thumbnailUrl,
  previewUrls,
  fileType,
}: ProductGalleryProps) {
  const images = [
    thumbnailUrl,
    ...previewUrls.filter((url) => Boolean(url) && url !== thumbnailUrl),
  ];

  const [activeIndex, setActiveIndex] = useState(0);
  const currentUrl = images[activeIndex] ?? thumbnailUrl;

  function showPrevious() {
    setActiveIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
  }

  function showNext() {
    setActiveIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));
  }

  return (
    <div className="flex flex-col gap-4">
      {/* 16:10 Main Preview */}
      <div className="relative w-full aspect-[16/10] rounded-card bg-lilac border border-fog overflow-hidden shadow-[0_1px_2px_rgba(11,18,32,0.06)]">
        { }
        <Image
          src={currentUrl}
          alt={`${title} preview ${activeIndex + 1}`}
          fill
          sizes="(max-width: 1023px) 100vw, 58vw"
          priority={activeIndex === 0}
          className="object-cover"
        />

        {/* File type pill */}
        <span className="absolute top-4 left-4 inline-flex items-center gap-1.5 h-7 px-3 rounded-full bg-snow/95 border border-fog font-label text-label-sm text-midnight">
          <span className="w-2 h-2 rounded-full bg-volt" aria-hidden="true" />
          <span>{fileType}</span>
        </span>

        {/* Pixel-step corner */}
        <div
          className="absolute top-0 right-0 flex flex-col items-end pointer-events-none"
          aria-hidden="true"
        >
          <div className="flex">
            <span className="w-2.5 h-2.5 bg-chalk" />
            <span className="w-2.5 h-2.5 bg-chalk" />
            <span className="w-2.5 h-2.5 bg-chalk" />
          </div>
          <div className="flex">
            <span className="w-2.5 h-2.5 bg-chalk" />
            <span className="w-2.5 h-2.5 bg-chalk" />
          </div>
          <div className="flex">
            <span className="w-2.5 h-2.5 bg-chalk" />
          </div>
        </div>

        {/* Left / Right arrows when multiple previews exist */}
        {images.length > 1 ? (
          <>
            <button
              type="button"
              aria-label="Previous preview"
              onClick={showPrevious}
              className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-snow/95 border border-fog text-midnight hover:bg-chalk inline-flex items-center justify-center shadow-[0_1px_2px_rgba(11,18,32,0.06)]"
            >
              <ChevronLeft size={20} strokeWidth={1.75} aria-hidden="true" />
            </button>
            <button
              type="button"
              aria-label="Next preview"
              onClick={showNext}
              className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-snow/95 border border-fog text-midnight hover:bg-chalk inline-flex items-center justify-center shadow-[0_1px_2px_rgba(11,18,32,0.06)]"
            >
              <ChevronRight size={20} strokeWidth={1.75} aria-hidden="true" />
            </button>
          </>
        ) : null}
      </div>

      {/* Thumbnail strip */}
      {images.length > 1 ? (
        <div className="grid grid-cols-4 gap-3">
          {images.map((url, idx) => {
            const isActive = idx === activeIndex;

            return (
              <button
                key={`${url}-${idx}`}
                type="button"
                aria-label={`Preview ${idx + 1}`}
                onClick={() => setActiveIndex(idx)}
                className={`relative aspect-[16/10] rounded-thumb bg-chalk border overflow-hidden transition-all duration-micro ${
                  isActive
                    ? "ring-2 ring-iris ring-offset-2 ring-offset-chalk border-iris"
                    : "border-fog hover:border-midnight/40"
                }`}
              >
                { }
                <Image
                  src={url}
                  alt={`${title} thumbnail ${idx + 1}`}
                  fill
                  sizes="(max-width: 1023px) 25vw, 15vw"
                  className="object-cover"
                />
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}