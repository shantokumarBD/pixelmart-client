"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";
import { ArrowRight } from "lucide-react";
import { SpotlightCard } from "@/components/motion/SpotlightCard";
import { ROUTES, type DigitalFileType } from "@/constants/domain";
import { useDesktopMotion } from "@/hooks/useDesktopMotion";
import { cn } from "@/lib/utils";

interface FormatSpec {
  fileType: DigitalFileType;
  label: string;
  description: string;
  tint: string;
}

const FORMAT_SPECS: readonly FormatSpec[] = [
  {
    fileType: "PSD",
    label: "Photoshop",
    description: "Layered Photoshop scenes, mockups & smart objects",
    tint: "bg-lilac",
  },
  {
    fileType: "AI",
    label: "Illustrator",
    description: "Scalable vector icons, brand marks & illustrations",
    tint: "bg-peach",
  },
  {
    fileType: "SKETCH",
    label: "Sketch",
    description: "Native symbol libraries & artboard component grids",
    tint: "bg-butter",
  },
  {
    fileType: "FIG",
    label: "Figma Files",
    description: "Auto-layout Figma UI kits, variables & prototypes",
    tint: "bg-lilac",
  },
  {
    fileType: "HTML",
    label: "HTML5 & CSS",
    description: "Clean semantic templates & production blocks",
    tint: "bg-mint",
  },
  {
    fileType: "MP4",
    label: "Motion Kits",
    description: "Studio video overlays, reels & Lottie packs",
    tint: "bg-aqua",
  },
  {
    fileType: "ZIP",
    label: "Full Source",
    description: "Next.js, React & TypeScript starter bundles",
    tint: "bg-sky",
  },
  {
    fileType: "EPUB",
    label: "E-Books",
    description: "Reflowable digital publications & creator guides",
    tint: "bg-rose",
  },
  {
    fileType: "PDF",
    label: "Guides & Docs",
    description: "Interactive handbooks, playbooks & checklists",
    tint: "bg-butter",
  },
];

function FormatPreviewGraphic({ spec }: { spec: FormatSpec }) {
  if (spec.fileType === "AI") {
    return (
      <div className="h-20 rounded-input bg-peach/60 border border-fog p-3 flex items-center justify-center">
        <svg width="110" height="44" viewBox="0 0 110 44" fill="none" aria-hidden="true">
          <path
            d="M10 34 C30 8, 52 8, 66 26 C78 40, 92 14, 100 10"
            stroke="#0B1220"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <rect
            x="6"
            y="30"
            width="8"
            height="8"
            rx="2"
            fill="#FFFFFF"
            stroke="#0B1220"
            strokeWidth="1.5"
          />
          <rect
            x="62"
            y="22"
            width="8"
            height="8"
            rx="2"
            fill="#C8F23D"
            stroke="#0B1220"
            strokeWidth="1.5"
          />
          <circle cx="100" cy="10" r="4" fill="#4A44E8" />
        </svg>
      </div>
    );
  }

  if (spec.fileType === "FIG") {
    return (
      <div className="h-20 rounded-input bg-lilac/60 border border-fog p-3 flex items-center justify-between gap-2">
        <div className="flex-1 h-full rounded-lg bg-snow border border-iris/40 p-2 flex flex-col justify-between">
          <span className="w-10 h-2 rounded-full bg-iris" />
          <span className="w-16 h-2 rounded-full bg-fog" />
        </div>
        <div className="w-12 h-full rounded-lg bg-midnight p-2 flex flex-col justify-between">
          <span className="w-6 h-2 rounded-full bg-volt" />
          <span className="w-8 h-2 rounded-full bg-snow/40" />
        </div>
      </div>
    );
  }

  if (spec.fileType === "SKETCH") {
    return (
      <div className="h-20 rounded-input bg-butter/60 border border-fog p-3 grid grid-cols-3 gap-2 items-center">
        <div className="h-12 rounded-lg bg-snow border border-fog p-1.5 flex flex-col justify-between">
          <span className="w-6 h-1.5 rounded bg-midnight" />
          <span className="w-full h-4 rounded bg-butter" />
        </div>
        <div className="h-12 rounded-lg bg-snow border border-fog p-1.5 flex flex-col justify-between">
          <span className="w-6 h-1.5 rounded bg-midnight" />
          <span className="w-full h-4 rounded bg-volt" />
        </div>
        <div className="h-12 rounded-lg bg-snow border border-fog p-1.5 flex flex-col justify-between">
          <span className="w-6 h-1.5 rounded bg-midnight" />
          <span className="w-full h-4 rounded bg-fog" />
        </div>
      </div>
    );
  }

  return (
    <div
      className={`h-20 rounded-input ${spec.tint}/60 border border-fog p-3 flex flex-col justify-between overflow-hidden`}
    >
      <div className="flex items-center gap-1.5">
        <span className="w-2.5 h-2.5 rounded-sm bg-iris" />
        <span className="w-16 h-2 rounded-full bg-midnight/80" />
        <span className="ml-auto w-6 h-2 rounded-full bg-snow" />
      </div>
      <div className="flex items-center gap-1.5 pl-3">
        <span className="w-2.5 h-2.5 rounded-sm bg-volt border border-midnight/20" />
        <span className="w-20 h-2 rounded-full bg-midnight/50" />
      </div>
      <div className="flex items-center gap-1.5 pl-6">
        <span className="w-2.5 h-2.5 rounded-sm bg-snow border border-fog" />
        <span className="w-14 h-2 rounded-full bg-slate/40" />
      </div>
    </div>
  );
}

interface FileFormatSliderSectionProps {
  formatCounts?: Partial<Record<DigitalFileType, number>>;
  totalProducts?: number;
}

export function FileFormatSliderSection({
  formatCounts,
  totalProducts = 0,
}: FileFormatSliderSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const canUseDesktopMotion = useDesktopMotion();
  const prefersReducedMotion = useReducedMotion();
  const [scrollPct, setScrollPct] = useState(0);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });

  const trackX = useTransform(
    scrollYProgress,
    [0, 1],
    ["0%", canUseDesktopMotion ? "-64%" : "-88%"]
  );

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    if (prefersReducedMotion) return;
    setScrollPct(Math.round(latest * 100));
  });

  const shouldAnimate = !prefersReducedMotion;

  const cards = (
    <>
      {FORMAT_SPECS.map((spec) => {
        const count = formatCounts?.[spec.fileType] ?? 0;

        return (
          <Link
            key={spec.fileType}
            href={`${ROUTES.explore}?fileType=${spec.fileType}`}
            className="snap-start w-[264px] sm:w-[280px] shrink-0 block"
          >
            <SpotlightCard
              borderTone="lilac"
              className="h-full"
              innerClassName="p-5 flex flex-col justify-between gap-4"
            >
              <div className="flex items-center justify-between">
                <span
                  className={`inline-flex items-center h-7 px-3 rounded-full ${spec.tint} border border-fog font-label text-label-sm text-midnight`}
                >
                  .{spec.fileType}
                </span>
                <span className="w-9 h-9 rounded-full bg-chalk border border-fog inline-flex items-center justify-center text-midnight group-hover:bg-volt transition-colors duration-micro">
                  <ArrowRight
                    size={17}
                    strokeWidth={1.75}
                    className="transition-transform duration-micro group-hover:rotate-45"
                    aria-hidden="true"
                  />
                </span>
              </div>

              <div className="flex flex-col gap-1">
                <h3 className="font-heading text-h2 text-midnight">
                  {spec.fileType}
                </h3>
                <p className="font-body text-body-sm text-slate">
                  {spec.description}
                </p>
              </div>

              <FormatPreviewGraphic spec={spec} />

              <span className="font-label text-label-sm text-slate group-hover:text-midnight transition-colors tabular-nums">
                {count > 0
                  ? `${count} ${count === 1 ? "product" : "products"}`
                  : `Explore ${spec.label}`}
              </span>
            </SpotlightCard>
          </Link>
        );
      })}

      <Link
        href={ROUTES.explore}
        className="snap-start w-[264px] sm:w-[280px] shrink-0 rounded-card bg-midnight text-snow p-6 flex flex-col justify-between gap-6 shadow-sm hover:-translate-y-1 transition-transform duration-standard"
      >
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center h-7 px-3 rounded-full bg-volt text-on-volt font-label text-label-sm">
            All Formats
          </span>
          <span className="w-10 h-10 rounded-full bg-snow/10 text-volt inline-flex items-center justify-center">
            <ArrowRight size={18} strokeWidth={1.75} aria-hidden="true" />
          </span>
        </div>
        <div className="flex flex-col gap-2">
          <h3 className="font-heading text-h2 text-snow">View all formats</h3>
          <p className="font-body text-body-sm text-fog">
            {totalProducts > 0
              ? `Browse ${totalProducts} live products across 9 native file types`
              : "Explore assets across 9 native digital file types"}
          </p>
        </div>
      </Link>
    </>
  );

  return (
    <section
      ref={sectionRef}
      aria-label="Browse by file format"
      className={cn(
        "relative w-full border-y border-fog bg-chalk",
        shouldAnimate && "min-h-[190vh] lg:min-h-[210vh]"
      )}
    >
      <div
        className={cn(
          "py-10 lg:py-20",
          shouldAnimate && "sticky top-16 lg:top-20"
        )}
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:pl-10 lg:pr-0 flex flex-col lg:flex-row lg:items-stretch gap-6 lg:gap-10">
          {/* Fixed Left Heading Column */}
          <div className="lg:w-[320px] shrink-0 flex flex-col justify-between py-1 lg:pr-4 gap-4 lg:gap-5">
            <div className="flex flex-col gap-2.5 lg:gap-3">
              <div className="inline-flex items-center gap-2.5">
                <span className="w-2 h-2 bg-volt shrink-0" aria-hidden="true" />
                <span className="font-heading text-eyebrow uppercase text-midnight">
                  File Formats
                </span>
              </div>
              <h2 className="font-heading text-h2 text-midnight">
                Browse by file format
              </h2>
              <p className="font-body text-body-sm sm:text-body text-slate">
                Jump straight to the native source files your workflow needs—from layered designs to production code.
              </p>
            </div>

            <div className="flex flex-col gap-2.5 lg:gap-3">
              {shouldAnimate ? (
                <div className="flex items-center justify-between font-caption text-caption text-slate tabular-nums">
                  <span>Scroll to explore</span>
                  <span className="font-label text-label-sm text-midnight">
                    {scrollPct}%
                  </span>
                </div>
              ) : null}
              <Link
                href={ROUTES.explore}
                className="inline-flex items-center gap-1.5 font-label text-label-md text-iris hover:underline self-start"
              >
                <span>View all 9 formats</span>
                <ArrowRight size={17} strokeWidth={1.75} aria-hidden="true" />
              </Link>
            </div>
          </div>

          {/* Right Scroll-Driven Row */}
          <div className="flex-1 min-w-0 flex flex-col gap-4 lg:gap-5">
            {shouldAnimate ? (
              <>
                <div className="overflow-x-clip py-2">
                  <motion.div
                    style={{ x: trackX }}
                    className="flex gap-4 lg:gap-5 w-max pr-4 lg:pr-10 will-change-transform"
                  >
                    {cards}
                  </motion.div>
                </div>

                <div className="lg:pr-10">
                  <div className="w-full h-1 rounded-full bg-fog overflow-hidden">
                    <motion.div
                      style={{ scaleX: scrollYProgress, originX: 0 }}
                      className="h-full w-full rounded-full bg-midnight"
                    />
                  </div>
                </div>
              </>
            ) : (
              <div className="flex gap-4 overflow-x-auto snap-x snap-mandatory pb-2">
                {cards}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}