"use client";

import { Star } from "lucide-react";

interface StarRatingProps {
  value: number;
  onChange?: (nextRating: number) => void;
  size?: number;
}

export function StarRating({ value, onChange, size = 18 }: StarRatingProps) {
  const isInteractive = typeof onChange === "function";

  return (
    <div
      className="inline-flex items-center gap-0.5 sm:gap-1"
      aria-label={`${value} out of 5 stars`}
    >
      {[1, 2, 3, 4, 5].map((star) => {
        const filled = star <= value;

        if (!isInteractive) {
          return (
            <Star
              key={star}
              size={size}
              strokeWidth={1.75}
              className={filled ? "text-amber fill-amber" : "text-fog"}
              aria-hidden="true"
            />
          );
        }

        return (
          <button
            key={star}
            type="button"
            onClick={() => onChange(star)}
            aria-label={`Rate ${star} star${star === 1 ? "" : "s"}`}
            className="min-w-9 min-h-9 p-1.5 rounded-full inline-flex items-center justify-center hover:scale-110 transition-transform cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-iris"
          >
            <Star
              size={size}
              strokeWidth={1.75}
              className={
                filled ? "text-amber fill-amber" : "text-slate/40 hover:text-amber"
              }
              aria-hidden="true"
            />
          </button>
        );
      })}
    </div>
  );
}