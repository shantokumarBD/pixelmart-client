"use client";

import { useRef, type ReactNode } from "react";
import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from "motion/react";
import { useDesktopMotion } from "@/hooks/useDesktopMotion";
import { cn } from "@/lib/utils";

interface VelocityMarqueeProps {
  children: ReactNode;
  direction?: "left" | "right";
  durationSeconds?: number;
  pauseOnHover?: boolean;
  enableVelocitySkew?: boolean;
  edgeFade?: boolean;
  className?: string;
  trackClassName?: string;
}

export function VelocityMarquee({
  children,
  direction = "left",
  durationSeconds = 36,
  pauseOnHover = true,
  enableVelocitySkew = false,
  edgeFade = true,
  className,
  trackClassName,
}: VelocityMarqueeProps) {
  const prefersReducedMotion = useReducedMotion();
  const canUseDesktopMotion = useDesktopMotion();
  const isHoveredRef = useRef(false);

  const trackProgress = useMotionValue(direction === "left" ? 0 : -50);
  const translateX = useTransform(trackProgress, (val) => `${val}%`);

  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(scrollVelocity, {
    stiffness: 180,
    damping: 30,
  });

  const skewX = useTransform(
    smoothVelocity,
    [-1800, 0, 1800],
    [-4, 0, 4]
  );

  const shouldAnimate = !prefersReducedMotion;
  const allowVelocitySkew = enableVelocitySkew && canUseDesktopMotion;

  useAnimationFrame((_time, delta) => {
    if (!shouldAnimate) return;
    if (pauseOnHover && isHoveredRef.current) return;

    const clampedDelta = Math.min(delta, 50);
    const velocityBoost = allowVelocitySkew
      ? 1 + Math.min(Math.abs(smoothVelocity.get()) / 900, 2.2)
      : 1;
    const step =
      (clampedDelta / 1000) * (50 / durationSeconds) * velocityBoost;

    let next = trackProgress.get();
    if (direction === "left") {
      next -= step;
      if (next <= -50) next += 50;
    } else {
      next += step;
      if (next >= 0) next -= 50;
    }

    trackProgress.set(next);
  });

  if (!shouldAnimate) {
    return (
      <div
        className={cn(
          "flex w-full items-stretch gap-4 overflow-x-auto snap-x snap-mandatory px-2 py-2.5",
          className
        )}
      >
        {children}
      </div>
    );
  }

  return (
    <div
      onMouseEnter={() => {
        isHoveredRef.current = true;
      }}
      onMouseLeave={() => {
        isHoveredRef.current = false;
      }}
      className={cn(
        "relative w-full overflow-hidden py-2.5",
        edgeFade &&
          "[mask-image:linear-gradient(to_right,transparent,black_6%,black_94%,transparent)]",
        className
      )}
    >
      <motion.div
        style={{
          x: translateX,
          skewX: allowVelocitySkew ? skewX : 0,
        }}
        className="flex w-max will-change-transform"
      >
        <div
          className={cn(
            "flex shrink-0 items-stretch gap-4 pr-4",
            trackClassName
          )}
        >
          {children}
        </div>
        <div
          aria-hidden="true"
          className={cn(
            "flex shrink-0 items-stretch gap-4 pr-4",
            trackClassName
          )}
        >
          {children}
        </div>
      </motion.div>
    </div>
  );
}