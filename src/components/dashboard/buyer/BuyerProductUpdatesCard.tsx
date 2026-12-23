import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, BellRing, Sparkles } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ROUTES } from "@/constants/domain";
import { formatDate } from "@/lib/format";
import type { ProductUpdateNotification } from "@/validations/order";

interface BuyerProductUpdatesCardProps {
  updates: ProductUpdateNotification[];
}

export function BuyerProductUpdatesCard({
  updates,
}: BuyerProductUpdatesCardProps) {
  if (updates.length === 0) {
    return null;
  }

  const newCount = updates.filter((u) => u.isNewSincePurchase).length;

  return (
    <Card className="p-5 sm:p-6 flex flex-col gap-4 border-fog bg-snow">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-fog pb-3.5">
        <div className="flex items-center gap-2.5">
          <span className="w-9 h-9 rounded-full bg-volt/40 border border-midnight/10 inline-flex items-center justify-center shrink-0">
            <BellRing
              size={17}
              strokeWidth={1.75}
              className="text-midnight"
              aria-hidden="true"
            />
          </span>
          <div>
            <h2 className="font-heading text-h4 text-midnight">
              Product Update Notifications
            </h2>
            <p className="text-xs text-slate">
              Release notes and version updates for assets you own
            </p>
          </div>
        </div>

        {newCount > 0 ? (
          <span className="inline-flex items-center gap-1 h-7 px-3 rounded-full bg-volt text-midnight text-xs font-bold tabular-nums">
            <Sparkles size={13} strokeWidth={2} aria-hidden="true" />
            <span>{newCount} new since purchase</span>
          </span>
        ) : null}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {updates.map((item) => (
          <article
            key={item.productId}
            className={`rounded-thumb border p-4 flex items-start gap-3.5 ${
              item.isNewSincePurchase
                ? "bg-volt/15 border-midnight/20"
                : "bg-chalk/60 border-fog"
            }`}
          >
            <div className="w-12 h-12 rounded-thumb bg-lilac border border-fog overflow-hidden shrink-0">
              <Image
                src={item.thumbnailUrl}
                alt={item.title}
                width={48}
                height={48}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="min-w-0 flex-1 flex flex-col gap-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-sm font-semibold text-midnight truncate">
                  {item.title}
                </h3>
                <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-snow border border-fog text-[11px] font-bold text-midnight tabular-nums">
                  v{item.version}
                </span>
                {item.isNewSincePurchase ? (
                  <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-volt text-[10px] font-extrabold uppercase tracking-wide text-midnight">
                    New Update
                  </span>
                ) : null}
              </div>

              {item.updateNote ? (
                <p className="text-xs text-slate leading-relaxed line-clamp-2">
                  {item.updateNote}
                </p>
              ) : null}

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[11px] text-slate tabular-nums">
                <span>
                  {item.lastUpdatedAt
                    ? `Updated ${formatDate(item.lastUpdatedAt)}`
                    : ""}
                  {item.orderCode ? ` · Order ${item.orderCode}` : ""}
                </span>

                <Link
                  href={ROUTES.productDetails(item.slug)}
                  className={buttonVariants({
                    variant: "outline",
                    size: "sm",
                    className: "h-7 px-2.5 text-xs",
                  })}
                >
                  <span>View Asset</span>
                  <ArrowUpRight size={13} strokeWidth={1.75} aria-hidden="true" />
                </Link>
              </div>
            </div>
          </article>
        ))}
      </div>
    </Card>
  );
}