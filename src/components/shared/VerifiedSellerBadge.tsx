import { BadgeCheck } from "lucide-react";

interface VerifiedSellerBadgeProps {
  variant?: "light" | "dark";
  compact?: boolean;
  className?: string;
}

export function VerifiedSellerBadge({
  variant = "light",
  compact = false,
  className = "",
}: VerifiedSellerBadgeProps) {
  const styles =
    variant === "dark"
      ? "bg-volt/15 border-volt/40 text-volt"
      : "bg-volt/35 border-midnight/15 text-midnight";

  return (
    <span
      title="Verified PixelMart Seller"
      className={`inline-flex items-center gap-1 rounded-full border font-semibold shrink-0 ${
        compact ? "h-5 px-2 text-[11px]" : "h-7 px-3 text-xs"
      } ${styles} ${className}`}
    >
      <BadgeCheck
        size={compact ? 12 : 14}
        strokeWidth={2}
        className={variant === "dark" ? "text-volt" : "text-iris"}
        aria-hidden="true"
      />
      <span>{compact ? "Verified" : "Verified Seller"}</span>
    </span>
  );
}