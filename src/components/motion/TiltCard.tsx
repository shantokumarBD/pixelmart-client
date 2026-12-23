"use client";

import type { PointerEvent, ReactNode } from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react";
import {
  DURATION,
  EASE_PIXEL,
  SPRING_UI,
  STAGGER_GAP,
  VIEWPORT_ONCE,
} from "@/lib/motion";
import { cn } from "@/lib/utils";

interface TiltCardProps {
  children: ReactNode;
  className?: string;
  maxTiltDeg?: number;
  staggerIndex?: number;
}

export function TiltCard({
  children,
  className,
  maxTiltDeg = 6,
  staggerIndex = 0,
}: TiltCardProps) {
  const prefersReducedMotion = useReducedMotion();
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);

  const rotateX = useSpring(
    useTransform(pointerY, [-0.5, 0.5], [maxTiltDeg, -maxTiltDeg]),
    SPRING_UI
  );
  const rotateY = useSpring(
    useTransform(pointerX, [-0.5, 0.5], [-maxTiltDeg, maxTiltDeg]),
    SPRING_UI
  );

  function handlePointerMove(event: PointerEvent<HTMLDivElement>): void {
    if (prefersReducedMotion || event.pointerType !== "mouse") {
      return;
    }
    const rect = event.currentTarget.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const normalizedX = (event.clientX - rect.left) / rect.width - 0.5;
    const normalizedY = (event.clientY - rect.top) / rect.height - 0.5;
    pointerX.set(normalizedX);
    pointerY.set(normalizedY);
  }

  function handlePointerLeave(): void {
    pointerX.set(0);
    pointerY.set(0);
  }

  const entranceDelay = Math.min(staggerIndex, 8) * STAGGER_GAP;

  return (
    <motion.div
      initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={VIEWPORT_ONCE}
      transition={{
        duration: DURATION.reveal,
        delay: prefersReducedMotion ? 0 : entranceDelay,
        ease: EASE_PIXEL,
      }}
      className={cn("h-full [perspective:900px]", className)}
    >
      <motion.div
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        style={prefersReducedMotion ? undefined : { rotateX, rotateY }}
        whileHover={prefersReducedMotion ? undefined : { y: -6 }}
        whileTap={{ scale: 0.99 }}
        transition={{ duration: DURATION.standard, ease: EASE_PIXEL }}
        className="h-full will-change-transform"
      >
        {children}
      </motion.div>
    </motion.div>
  );
}