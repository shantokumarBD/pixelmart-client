"use client";

import type { PointerEvent, ReactNode } from "react";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
} from "motion/react";
import { DURATION, EASE_PIXEL } from "@/lib/motion";
import { cn } from "@/lib/utils";

type BorderTone = "lilac" | "mint";

interface SpotlightCardProps {
  children: ReactNode;
  className?: string;
  innerClassName?: string;
  borderTone?: BorderTone;
}

const GRADIENT_BORDERS: Record<BorderTone, string> = {
  lilac: "from-volt to-lilac",
  mint: "from-volt to-mint",
};

export function SpotlightCard({
  children,
  className,
  innerClassName,
  borderTone = "lilac",
}: SpotlightCardProps) {
  const prefersReducedMotion = useReducedMotion();
  const mouseX = useMotionValue(-999);
  const mouseY = useMotionValue(-999);

  const secondaryGlow =
    borderTone === "mint"
      ? "rgba(213, 245, 227, 0.18)"
      : "rgba(230, 225, 255, 0.16)";

  const spotlightBackground = useMotionTemplate`radial-gradient(240px circle at ${mouseX}px ${mouseY}px, rgba(200, 242, 61, 0.26), ${secondaryGlow} 45%, transparent 72%)`;

  function handlePointerMove(event: PointerEvent<HTMLDivElement>): void {
    if (prefersReducedMotion || event.pointerType !== "mouse") {
      return;
    }
    const rect = event.currentTarget.getBoundingClientRect();
    mouseX.set(event.clientX - rect.left);
    mouseY.set(event.clientY - rect.top);
  }

  function handlePointerLeave(): void {
    mouseX.set(-999);
    mouseY.set(-999);
  }

  return (
    <motion.div
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      whileHover={prefersReducedMotion ? undefined : { y: -6 }}
      transition={{ duration: DURATION.standard, ease: EASE_PIXEL }}
      className={cn(
        "group relative rounded-card bg-fog p-[1.5px] shadow-sm transition-shadow duration-standard hover:shadow-md",
        className
      )}
    >
      {/* Gradient border reveal on hover */}
      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-0 rounded-card bg-gradient-to-br opacity-0 transition-opacity duration-standard group-hover:opacity-100",
          GRADIENT_BORDERS[borderTone]
        )}
      />

      {/* Translucent frosted snow panel + cursor spotlight */}
      <div
        className={cn(
          "relative z-10 h-full overflow-hidden rounded-[22.5px] bg-snow transition-colors duration-standard group-hover:bg-snow/80",
          innerClassName
        )}
      >
        {!prefersReducedMotion ? (
          <motion.div
            aria-hidden="true"
            style={{ background: spotlightBackground }}
            className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-standard group-hover:opacity-100"
          />
        ) : null}

        <div className="relative z-10 h-full">{children}</div>
      </div>
    </motion.div>
  );
}