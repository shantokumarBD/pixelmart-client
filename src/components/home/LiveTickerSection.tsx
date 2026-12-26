"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { Sparkles, Tag } from "lucide-react";
import { ROUTES } from "@/constants/domain";
import type { CategoryItem, PublicProduct } from "@/lib/api/catalog";
import { formatPaisa } from "@/lib/format";

interface TickerItem {
  key: string;
  label: string;
  badge: string;
  regularPrice?: string;
  isOffer: boolean;
  href: string;
}

export function LiveTickerSection({
  products,
  categories,
}: {
  products: PublicProduct[];
  categories: CategoryItem[];
}) {
  const prefersReducedMotion = useReducedMotion();

  const offerItems: TickerItem[] = [];
  const regularItems: TickerItem[] = [];

  for (const product of products) {
    const hasDiscount =
      product.discountPrice !== null && product.discountPrice < product.price;

    if (hasDiscount && product.discountPrice !== null) {
      const percentOff = Math.round(
        ((product.price - product.discountPrice) / product.price) * 100
      );
      offerItems.push({
        key: `offer-${product._id}`,
        label: product.title,
        badge: `${percentOff}% OFF · ${formatPaisa(product.discountPrice)}`,
        regularPrice: formatPaisa(product.price),
        isOffer: true,
        href: ROUTES.productDetails(product.slug),
      });
      continue;
    }

    regularItems.push({
      key: `prod-${product._id}`,
      label: product.title,
      badge: formatPaisa(product.price),
      isOffer: false,
      href: ROUTES.productDetails(product.slug),
    });
  }

  const categoryItems: TickerItem[] = categories.map((c) => ({
    key: `cat-${c._id}`,
    label: c.name,
    badge: "Category",
    isOffer: false,
    href: `${ROUTES.explore}?category=${encodeURIComponent(c._id)}`,
  }));

  const baseItems = [...offerItems, ...regularItems, ...categoryItems];

  if (baseItems.length === 0) {
    return null;
  }

  const normalized =
    baseItems.length < 4
      ? [...baseItems, ...baseItems, ...baseItems]
      : baseItems;
  const trackItems = [...normalized, ...normalized];

  return (
    <section
      aria-label="Live discounts and marketplace ticker"
      className="w-full border-y border-fog bg-midnight py-3 text-snow overflow-hidden"
    >
      {prefersReducedMotion ? (
        <div className="flex items-center gap-6 overflow-x-auto px-4">
          {normalized.map((item) => (
            <Link
              key={item.key}
              href={item.href}
              className="group inline-flex shrink-0 items-center gap-2.5 text-xs sm:text-sm font-medium text-snow/90 hover:text-volt transition-colors"
            >
              {item.isOffer ? (
                <Tag
                  size={13}
                  strokeWidth={2}
                  className="text-volt shrink-0"
                  aria-hidden="true"
                />
              ) : (
                <Sparkles
                  size={13}
                  strokeWidth={2}
                  className="text-volt/80 shrink-0"
                  aria-hidden="true"
                />
              )}

              <span className="font-semibold">{item.label}</span>

              {item.regularPrice ? (
                <span className="text-[11px] text-chalk/55 line-through tabular-nums">
                  {item.regularPrice}
                </span>
              ) : null}

              <span
                className={
                  item.isOffer
                    ? "rounded-full bg-volt px-2.5 py-0.5 text-[11px] font-extrabold text-midnight tabular-nums"
                    : "rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-bold text-volt tabular-nums group-hover:bg-volt group-hover:text-midnight transition-colors"
                }
              >
                {item.badge}
              </span>
            </Link>
          ))}
        </div>
      ) : (
        <motion.div
          initial={{ x: "-50%" }}
          animate={{ x: "0%" }}
          transition={{ repeat: Infinity, duration: 65, ease: "linear" }}
          className="flex w-max items-center gap-6 pr-6 will-change-transform"
        >
          {trackItems.map((item, idx) => (
            <Link
              key={`${item.key}-${idx}`}
              href={item.href}
              aria-hidden={idx >= normalized.length}
              tabIndex={idx >= normalized.length ? -1 : undefined}
              className="group inline-flex shrink-0 items-center gap-2.5 text-xs sm:text-sm font-medium text-snow/90 hover:text-volt transition-colors"
            >
              {item.isOffer ? (
                <Tag
                  size={13}
                  strokeWidth={2}
                  className="text-volt shrink-0"
                  aria-hidden="true"
                />
              ) : (
                <Sparkles
                  size={13}
                  strokeWidth={2}
                  className="text-volt/80 shrink-0"
                  aria-hidden="true"
                />
              )}

              <span className="font-semibold">{item.label}</span>

              {item.regularPrice ? (
                <span className="text-[11px] text-chalk/55 line-through tabular-nums">
                  {item.regularPrice}
                </span>
              ) : null}

              <span
                className={
                  item.isOffer
                    ? "rounded-full bg-volt px-2.5 py-0.5 text-[11px] font-extrabold text-midnight tabular-nums"
                    : "rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-bold text-volt tabular-nums group-hover:bg-volt group-hover:text-midnight transition-colors"
                }
              >
                {item.badge}
              </span>
            </Link>
          ))}
        </motion.div>
      )}
    </section>
  );
}