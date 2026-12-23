import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Star, User } from "lucide-react";
import { VerifiedSellerBadge } from "@/components/shared/VerifiedSellerBadge";
import { ROUTES } from "@/constants/domain";
import type { PublicCreator } from "@/validations/analytics";

export function FeaturedCreatorsSection({
  creators,
}: {
  creators: PublicCreator[];
}) {
  if (creators.length === 0) return null;

  return (
    <section
      aria-label="Featured creators"
      className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 py-6"
    >
      <div className="bg-midnight text-snow rounded-[28px] sm:rounded-[36px] p-6 sm:p-10 flex flex-col gap-7">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="flex flex-col gap-1">
            <span className="font-heading text-eyebrow uppercase text-volt">
              Creators
            </span>
            <h2 className="font-heading text-h2 text-snow">
              Meet the creators
            </h2>
          </div>

          <Link
            href={ROUTES.becomeSeller}
            className="text-sm font-semibold text-volt hover:underline inline-flex items-center gap-1"
          >
            <span>Become a creator</span>
            <ArrowRight size={15} strokeWidth={1.75} aria-hidden="true" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {creators.slice(0, 6).map((creator) => (
            <Link
              key={creator._id}
              href={ROUTES.sellerProfile(creator._id)}
              className="group rounded-card bg-snow/10 border border-snow/15 p-5 flex items-center gap-4 hover:bg-snow/15 transition-colors"
            >
              <div className="w-12 h-12 rounded-full bg-lilac border-2 border-volt overflow-hidden shrink-0 flex items-center justify-center">
                {creator.image ? (
                  <Image
                    src={creator.image}
                    alt={creator.storeName}
                    width={48}
                    height={48}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <User
                    size={20}
                    strokeWidth={1.75}
                    className="text-midnight"
                    aria-hidden="true"
                  />
                )}
              </div>

              <div className="min-w-0 flex-1 flex flex-col gap-1">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-sm font-bold text-snow truncate group-hover:text-volt transition-colors">
                    {creator.storeName}
                  </span>
                  {creator.isVerified ? (
                    <VerifiedSellerBadge variant="dark" compact />
                  ) : null}
                </div>
                <div className="flex flex-wrap items-center gap-2 text-xs text-fog tabular-nums">
                  <span>{creator.approvedProducts} products</span>
                  <span>·</span>
                  <span>{creator.totalSales} sales</span>
                  {creator.averageRating > 0 ? (
                    <>
                      <span>·</span>
                      <span className="inline-flex items-center gap-0.5 text-volt">
                        <Star
                          size={11}
                          strokeWidth={2}
                          className="fill-volt"
                          aria-hidden="true"
                        />
                        {creator.averageRating.toFixed(1)}
                      </span>
                    </>
                  ) : null}
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}