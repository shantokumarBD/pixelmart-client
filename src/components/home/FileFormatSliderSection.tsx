"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { ArrowLeft, ArrowRight, FileCode2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DIGITAL_FILE_TYPES,
  ROUTES,
  type DigitalFileType,
} from "@/constants/domain";

const FORMAT_DETAILS: Record<
  DigitalFileType,
  { label: string; hint: string; tint: string }
> = {
  FIG: { label: "Figma Files", hint: "UI kits & design systems", tint: "bg-lilac" },
  HTML: { label: "HTML5 & CSS", hint: "Ready landing pages", tint: "bg-mint" },
  ZIP: { label: "Full Source", hint: "Next.js & React starters", tint: "bg-sky" },
  PDF: { label: "Guides & Docs", hint: "Handbooks & checklists", tint: "bg-butter" },
  PSD: { label: "Photoshop", hint: "Layered mockups & prints", tint: "bg-peach" },
  AI: { label: "Illustrator", hint: "Scalable brand vectors", tint: "bg-peach" },
  SKETCH: { label: "Sketch Apps", hint: "Component libraries", tint: "bg-rose" },
  MP4: { label: "Motion Kits", hint: "Video & Lottie packs", tint: "bg-aqua" },
  EPUB: { label: "E-Books", hint: "Digital publications", tint: "bg-butter" },
};

const MAX_OFFSET = Math.max(0, DIGITAL_FILE_TYPES.length - 4);

export function FileFormatSliderSection() {
  const [slideIndex, setSlideIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (MAX_OFFSET <= 0 || isPaused) {
      return;
    }

    const timer = window.setInterval(() => {
      setSlideIndex((prev) => (prev >= MAX_OFFSET ? 0 : prev + 1));
    }, 3000);

    return () => window.clearInterval(timer);
  }, [isPaused]);

  function handlePrev() {
    setSlideIndex((prev) => (prev <= 0 ? MAX_OFFSET : prev - 1));
  }

  function handleNext() {
    setSlideIndex((prev) => (prev >= MAX_OFFSET ? 0 : prev + 1));
  }

  return (
    <section
      aria-label="Browse by file format slider"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 py-10 flex flex-col gap-5 overflow-hidden"
    >
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex flex-col gap-1">
          <span className="font-heading text-eyebrow uppercase text-slate">
            Formats &amp; Stacks
          </span>
          <h2 className="font-heading text-h2 text-midnight">
            Browse by file format
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="icon-sm"
            aria-label="Slide formats left"
            onClick={handlePrev}
          >
            <ArrowLeft className="size-4" />
          </Button>
          <Button
            type="button"
            variant="outline"
            size="icon-sm"
            aria-label="Slide formats right"
            onClick={handleNext}
          >
            <ArrowRight className="size-4" />
          </Button>
        </div>
      </div>

      <div className="overflow-hidden">
        <motion.div
          animate={{ x: `-${slideIndex * 240}px` }}
          transition={{ type: "spring", stiffness: 240, damping: 26 }}
          className="flex gap-4"
        >
          {DIGITAL_FILE_TYPES.map((fileType) => {
            const meta = FORMAT_DETAILS[fileType];
            return (
              <Link
                key={fileType}
                href={`${ROUTES.explore}?fileType=${fileType}`}
                className="group w-[224px] shrink-0 rounded-card border border-fog bg-snow p-5 flex flex-col justify-between gap-4 transition-colors hover:border-midnight"
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center h-7 px-3 rounded-full ${meta.tint} text-midnight text-xs font-extrabold`}
                  >
                    {fileType}
                  </span>
                  <FileCode2 className="size-4 text-slate group-hover:text-midnight transition-colors" />
                </div>

                <div>
                  <p className="font-heading font-bold text-base text-midnight">
                    {meta.label}
                  </p>
                  <p className="mt-0.5 text-xs text-slate">{meta.hint}</p>
                </div>
              </Link>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}