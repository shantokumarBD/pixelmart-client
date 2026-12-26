"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import {
  motion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from "motion/react";

import { VelocityMarquee } from "@/components/motion/VelocityMarquee";
import { useDesktopMotion } from "@/hooks/useDesktopMotion";
import type { PublicProduct } from "@/lib/api/catalog";
import { formatDate, formatFileSize } from "@/lib/format";
import { SPRING_UI } from "@/lib/motion";

interface UpdatedAssetsSectionProps {
  products: PublicProduct[];
}

const BAND_PILL_BG = [
  "bg-snow",
  "bg-lilac",
  "bg-snow",
  "bg-mint",
  "bg-snow",
  "bg-peach",
  "bg-butter",
  "bg-sky",
] as const;

function getReleaseTimestamp(product: PublicProduct): number {
  const iso = product.lastUpdatedAt || product.updatedAt || product.createdAt;
  const parsed = new Date(iso).getTime();
  return Number.isNaN(parsed) ? 0 : parsed;
}

function getReleaseLabel(product: PublicProduct): string {
  return formatDate(product.lastUpdatedAt || product.updatedAt || product.createdAt);
}

interface ReleaseCardProps {
  product: PublicProduct;
  isFeaturedCenter?: boolean;
  compact?: boolean;
}

function ReleaseCard({
  product,
  isFeaturedCenter = false,
  compact = false,
}: ReleaseCardProps) {
  const versionLabel = `v${product.version || "1.0.0"}`;
  const releaseSummary = product.updateNote?.trim() || product.shortDescription;

  return (
    <article
      className={`group relative rounded-card border border-fog bg-snow/95 backdrop-blur-md transition-all duration-standard hover:border-volt hover:bg-snow/80 hover:shadow-[0_20px_40px_-14px_rgba(11,18,32,0.16)] flex flex-col ${
        compact
          ? "p-4 gap-2.5 shadow-sm"
          : isFeaturedCenter
            ? "w-[280px] xl:w-[348px] p-5 xl:p-7 gap-3.5 shadow-[0_16px_36px_-12px_rgba(11,18,32,0.18)]"
            : "w-[252px] xl:w-[310px] p-5 xl:p-6 gap-3 shadow-[0_12px_28px_-10px_rgba(11,18,32,0.14)]"
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center h-6 px-3 rounded-pill bg-lilac text-midnight group-hover:bg-volt group-hover:text-on-volt group-hover:shadow-[0_0_18px_rgba(200,242,61,0.75)] transition-all duration-standard font-label text-label-sm tabular-nums w-fit">
          {versionLabel}
          {isFeaturedCenter && product.updateNote ? " · Updated" : ""}
        </span>
        <span className="font-caption text-caption text-slate shrink-0">
          {getReleaseLabel(product)}
        </span>
      </div>

      <h3
        className={`text-midnight line-clamp-1 ${
          compact
            ? "font-h4 text-h4"
            : isFeaturedCenter
              ? "font-h3 text-h3"
              : "font-h4 text-h4"
        }`}
      >
        {product.title}
      </h3>

      {compact ? (
        <p className="font-body-sm text-body-sm text-slate line-clamp-2">
          {releaseSummary}
        </p>
      ) : (
        <ul className="flex flex-col gap-1.5 font-body-sm text-body-sm text-slate">
          <li className="line-clamp-2">• {releaseSummary}</li>
          <li>
            • {product.fileType} · {formatFileSize(product.fileSizeBytes)}
          </li>
          {isFeaturedCenter ? (
            <li className="truncate">
              • {product.categoryName} by {product.sellerName}
            </li>
          ) : null}
        </ul>
      )}

      <Link
        href={`/products/${product.slug}`}
        className="inline-flex items-center gap-1.5 font-label text-label-sm lg:text-label-md text-midnight pt-1 w-fit"
      >
        <span>Inspect release</span>
        <ArrowUpRight
          className="h-4 w-4 transition-transform duration-micro group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
          strokeWidth={1.75}
          aria-hidden="true"
        />
      </Link>
    </article>
  );
}

export function UpdatedAssetsSection({ products }: UpdatedAssetsSectionProps) {
  const enableDesktopMotion = useDesktopMotion();
  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);

  // Measure scroll speed regardless of up/down direction (0..1800 px/s)
  const rawSpeed = useTransform(scrollVelocity, (v) => Math.min(Math.abs(v), 1800));
  const smoothSpeed = useSpring(rawSpeed, SPRING_UI);

  const leftFanRotate = useTransform(smoothSpeed, [0, 1800], [-3, -10]);
  const rightFanRotate = useTransform(smoothSpeed, [0, 1800], [3, 10]);
  const sideFanY = useTransform(smoothSpeed, [0, 1800], [4, 12]);
  const leftFanX = useTransform(smoothSpeed, [0, 1800], [18, -10]);
  const rightFanX = useTransform(smoothSpeed, [0, 1800], [-18, 10]);

  if (products.length === 0) {
    return null;
  }

  const sortedReleases = [...products].sort(
    (a, b) => getReleaseTimestamp(b) - getReleaseTimestamp(a)
  );

  const topThree = sortedReleases.slice(0, 3);
  const centerProduct = topThree[0];
  const leftProduct = topThree[1];
  const rightProduct = topThree[2];

  const firstBand = sortedReleases;
  const secondBand = [...sortedReleases].reverse();

  return (
    <section
      aria-labelledby="freshly-updated-heading"
      className="py-12 md:py-16 px-4 sm:px-6 lg:px-8"
    >
      <div className="mx-auto max-w-[1200px] bg-chalk border border-fog rounded-card py-10 md:py-14 overflow-x-clip">
        <div className="px-5 sm:px-10 mb-6 lg:mb-8 flex flex-wrap items-end justify-between gap-4">
          <div className="flex flex-col gap-2">
            <div className="inline-flex items-center gap-2.5">
              <span className="w-2 h-2 bg-volt shrink-0" aria-hidden="true" />
              <span className="font-eyebrow text-eyebrow uppercase text-midnight">
                Changelog &amp; Releases
              </span>
            </div>
            <h2
              id="freshly-updated-heading"
              className="font-h2 text-2xl sm:text-h2 text-midnight"
            >
              Freshly updated assets
            </h2>
          </div>

          <Link
            href="/explore-products?sort=recent"
            className="inline-flex items-center gap-1.5 font-label text-label-md text-midnight hover:text-volt-deep transition-colors"
          >
            <span>Browse latest releases</span>
            <ArrowUpRight className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
          </Link>
        </div>

        {/* Desktop (-2deg kinetic ticker bands + 3-card fan) */}
        <div className="hidden lg:block">
          <div className="flex flex-col gap-3 -mx-6 -rotate-2">
            <VelocityMarquee
              direction="left"
              durationSeconds={30}
              enableVelocitySkew={true}
              edgeFade={false}
              trackClassName="gap-3"
            >
              {firstBand.map((item, idx) => (
                <Link
                  key={`band-top-${item._id}`}
                  href={`/products/${item.slug}`}
                  className={`shrink-0 inline-flex items-center gap-2 h-9 px-4 rounded-pill border border-fog font-label text-label-sm text-midnight hover:border-midnight transition-colors ${
                    BAND_PILL_BG[idx % BAND_PILL_BG.length]
                  }`}
                >
                  <span className="tabular-nums">v{item.version || "1.0.0"}</span>
                  <span aria-hidden="true">·</span>
                  <span className="max-w-[180px] truncate">{item.title}</span>
                </Link>
              ))}
            </VelocityMarquee>

            <VelocityMarquee
              direction="right"
              durationSeconds={34}
              enableVelocitySkew={true}
              edgeFade={false}
              trackClassName="gap-3"
            >
              {secondBand.map((item, idx) => (
                <Link
                  key={`band-bot-${item._id}`}
                  href={`/products/${item.slug}`}
                  className={`shrink-0 inline-flex items-center gap-2 h-9 px-4 rounded-pill border border-fog font-label text-label-sm text-midnight hover:border-midnight transition-colors ${
                    BAND_PILL_BG[(idx + 4) % BAND_PILL_BG.length]
                  }`}
                >
                  <span className="tabular-nums">v{item.version || "1.0.0"}</span>
                  <span aria-hidden="true">·</span>
                  <span className="max-w-[180px] truncate">{item.title}</span>
                </Link>
              ))}
            </VelocityMarquee>
          </div>

          <div className="relative z-10 -mt-10 px-6 xl:px-10 flex items-center justify-center gap-3 xl:gap-4">
            {leftProduct ? (
              <motion.div
                style={
                  enableDesktopMotion
                    ? {
                        rotate: leftFanRotate,
                        y: sideFanY,
                        x: leftFanX,
                      }
                    : undefined
                }
                className="relative z-10"
              >
                <ReleaseCard product={leftProduct} />
              </motion.div>
            ) : null}

            {centerProduct ? (
              <div className="relative z-20">
                <ReleaseCard product={centerProduct} isFeaturedCenter={true} />
              </div>
            ) : null}

            {rightProduct ? (
              <motion.div
                style={
                  enableDesktopMotion
                    ? {
                        rotate: rightFanRotate,
                        y: sideFanY,
                        x: rightFanX,
                      }
                    : undefined
                }
                className="relative z-10"
              >
                <ReleaseCard product={rightProduct} />
              </motion.div>
            ) : null}
          </div>
        </div>

        {/* Mobile (clean vertical changelog list without angled strips) */}
        <div className="lg:hidden px-4 sm:px-10 flex flex-col gap-3">
          {topThree.map((item, index) => (
            <ReleaseCard
              key={item._id}
              product={item}
              isFeaturedCenter={index === 0}
              compact={true}
            />
          ))}
        </div>
      </div>
    </section>
  );
}