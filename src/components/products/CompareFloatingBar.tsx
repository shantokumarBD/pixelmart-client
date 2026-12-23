"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { GitCompareArrows, X } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { ROUTES } from "@/constants/domain";
import { useCompareList } from "@/hooks/useCompareList";

export function CompareFloatingBar() {
  const pathname = usePathname();
  const { compareIds, clearCompare } = useCompareList();

  const shouldHide =
    compareIds.length === 0 ||
    pathname.startsWith(ROUTES.compare) ||
    pathname.startsWith("/checkout") ||
    pathname.startsWith("/payment") ||
    pathname.startsWith("/login") ||
    pathname.startsWith("/register");

  if (shouldHide) {
    return null;
  }

  return (
    <div className="fixed bottom-20 left-4 sm:bottom-5 sm:left-5 z-40 flex items-center gap-2 rounded-full border border-fog bg-midnight py-1.5 pl-3.5 pr-2 text-snow shadow-lg">
      <GitCompareArrows className="size-4 text-volt shrink-0" />
      <span className="text-xs font-semibold whitespace-nowrap">
        {compareIds.length} / 3 selected
      </span>

      <Link
        href={`${ROUTES.compare}?ids=${encodeURIComponent(compareIds.join(","))}`}
        className={buttonVariants({
          size: "sm",
          className: "h-7 px-3 text-[11px]",
        })}
      >
        Compare Now
      </Link>

      <button
        type="button"
        onClick={clearCompare}
        aria-label="Clear compare list"
        className="size-7 rounded-full text-chalk/80 hover:bg-white/15 hover:text-white inline-flex items-center justify-center cursor-pointer"
      >
        <X className="size-3.5" />
      </button>
    </div>
  );
}