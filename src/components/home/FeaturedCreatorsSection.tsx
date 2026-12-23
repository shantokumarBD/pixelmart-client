"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Star, User, Users } from "lucide-react";
import { VelocityMarquee } from "@/components/motion/VelocityMarquee";
import { VerifiedSellerBadge } from "@/components/shared/VerifiedSellerBadge";
import { ROUTES } from "@/constants/domain";
import type { PublicProduct } from "@/lib/api/catalog";
import type { PublicCreator } from "@/validations/analytics";

const MINI_TILE_TINTS = ["bg-lilac", "bg-sky", "bg-mint"] as const;

interface FeaturedCreatorsSectionProps {
  creators: PublicCreator[];
  products?: PublicProduct[];
}

function CreatorStripCard({
  creator,
  creatorProducts,
}: {
  creator: PublicCreator;
  creatorProducts: PublicProduct[];
}) {
  const thumbSlots = [0, 1, 2].map((slot) => creatorProducts[slot] ?? null);

  return (
    <Link
      href={ROUTES.sellerProfile(creator._id)}
      className="group snap-start w-[276px] sm:w-[296px] shrink-0 bg-snow text-midnight rounded-card p-5 border-2 border-fog hover:border-volt shadow-sm hover:shadow-[0_18px_36px_-12px_rgba(200,242,61,0.28)] transition-all duration-standard flex flex-col justify-between gap-5"
    >
      {/* Top Avatar + Store Name */}
      <div className="flex items-center gap-3.5">
        <div className="relative w-14 h-14 rounded-full p-[3px] shrink-0">
          {/* Resting Volt Ring */}
          <span
            aria-hidden="true"
            className="absolute inset-0 rounded-full bg-volt transition-opacity duration-standard group-hover:opacity-0"
          />
          {/* Rotating Gradient Ring on Hover */}
          <span
            aria-hidden="true"
            className="absolute inset-0 rounded-full bg-gradient-to-tr from-volt via-iris to-mint opacity-0 transition-opacity duration-standard group-hover:opacity-100 group-hover:animate-[spin_2.6s_linear_infinite] motion-reduce:animate-none"
          />

          <div className="relative z-10 w-full h-full rounded-full bg-lilac border-2 border-snow overflow-hidden flex items-center justify-center">
            {creator.image ? (
              <Image
                src={creator.image}
                alt={creator.storeName}
                width={52}
                height={52}
                className="w-full h-full object-cover"
              />
            ) : (
              <User
                size={22}
                strokeWidth={1.75}
                className="text-midnight"
                aria-hidden="true"
              />
            )}
          </div>
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5 min-w-0">
            <h3 className="font-heading text-h4 text-midnight truncate">
              {creator.storeName}
            </h3>
            {creator.isVerified ? <VerifiedSellerBadge compact /> : null}
          </div>

          <p className="font-caption text-caption text-slate tabular-nums">
            {creator.approvedProducts}{" "}
            {creator.approvedProducts === 1
              ? "published product"
              : "published products"}
          </p>

          {creator.averageRating > 0 ? (
            <div className="mt-1 inline-flex items-center gap-1 font-caption text-caption text-midnight tabular-nums">
              <Star
                size={12}
                strokeWidth={2}
                className="text-amber fill-amber"
                aria-hidden="true"
              />
              <span>{creator.averageRating.toFixed(1)}</span>
              <span className="text-slate">· {creator.totalSales} sales</span>
            </div>
          ) : null}
        </div>
      </div>

      {/* Bottom Stacked Thumbnails Fan-Out + View Profile Pill */}
      <div className="flex items-center justify-between gap-2 pt-1">
        <div className="flex items-center -space-x-3 transition-all duration-standard group-hover:space-x-1.5">
          {thumbSlots.map((item, idx) => {
            const fanClass =
              idx === 0
                ? "group-hover:-rotate-6"
                : idx === 1
                ? "group-hover:-translate-y-0.5"
                : "group-hover:rotate-6";

            return (
              <div
                key={`${creator._id}-slot-${idx}`}
                className={`relative w-12 h-11 rounded-input ${MINI_TILE_TINTS[idx]} border-2 border-snow shadow-sm overflow-hidden transition-transform duration-standard ${fanClass}`}
              >
                {item ? (
                  <Image
                    src={item.thumbnailUrl}
                    alt={item.title}
                    fill
                    sizes="48px"
                    className="object-cover"
                  />
                ) : null}
              </div>
            );
          })}
        </div>

        <span className="inline-flex items-center h-8 px-3 rounded-full bg-midnight/90 text-snow font-label text-label-sm shrink-0 opacity-0 translate-x-1 transition-all duration-standard group-hover:opacity-100 group-hover:translate-x-0">
          View profile
        </span>
      </div>
    </Link>
  );
}

export function FeaturedCreatorsSection({
  creators,
  products = [],
}: FeaturedCreatorsSectionProps) {
  const list = creators.slice(0, 6);

  function getProductsForCreator(creatorId: string): PublicProduct[] {
    return products.filter((item) => item.sellerId === creatorId).slice(0, 3);
  }

  return (
    <section
      aria-label="Featured creators"
      className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 py-8"
    >
      <div className="bg-midnight text-snow rounded-[28px] sm:rounded-[40px] p-6 sm:p-10 lg:p-12 flex flex-col gap-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="flex flex-col gap-2 max-w-xl">
            <div className="inline-flex items-center gap-2.5">
              <span className="w-2 h-2 bg-volt shrink-0" aria-hidden="true" />
              <span className="font-heading text-eyebrow uppercase text-volt">
                Featured Creators
              </span>
            </div>
            <h2 className="font-heading text-h2 sm:text-h1 text-snow">
              Featured creators
            </h2>
            <p className="font-body text-body-sm sm:text-body text-fog/80">
              Independent designers, engineers, and studios shipping production-ready digital assets.
            </p>
          </div>

          <Link
            href={ROUTES.explore}
            className="inline-flex items-center gap-1.5 font-label text-label-md text-volt hover:underline"
          >
            <span>Browse all creators</span>
            <ArrowRight size={17} strokeWidth={1.75} aria-hidden="true" />
          </Link>
        </div>

        {list.length === 0 ? (
          <div className="rounded-card bg-snow/5 border border-snow/15 p-10 flex flex-col items-center justify-center text-center gap-2">
            <Users
              size={24}
              strokeWidth={1.75}
              className="text-volt"
              aria-hidden="true"
            />
            <p className="font-heading text-h4 text-snow">
              Creators will appear here soon
            </p>
            <p className="font-body text-body-sm text-fog/75 max-w-md">
              Verified creators and studios publishing digital products will appear in this strip automatically.
            </p>
          </div>
        ) : list.length < 3 ? (
          <div className="flex flex-wrap gap-5">
            {list.map((creator) => (
              <CreatorStripCard
                key={creator._id}
                creator={creator}
                creatorProducts={getProductsForCreator(creator._id)}
              />
            ))}
          </div>
        ) : (
          <VelocityMarquee direction="left" durationSeconds={38}>
            {list.map((creator) => (
              <CreatorStripCard
                key={creator._id}
                creator={creator}
                creatorProducts={getProductsForCreator(creator._id)}
              />
            ))}
          </VelocityMarquee>
        )}
      </div>
    </section>
  );
}