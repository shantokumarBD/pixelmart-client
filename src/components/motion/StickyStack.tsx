"use client";

import { useRef, type ReactNode } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from "motion/react";
import { useDesktopMotion } from "@/hooks/useDesktopMotion";
import { cn } from "@/lib/utils";

export interface StickyStackItem {
  id: string;
  content: ReactNode;
}

interface StickyStackCardProps {
  item: StickyStackItem;
  index: number;
  total: number;
  progress: MotionValue<number>;
  baseTopPx: number;
  offsetStepPx: number;
}

function StickyStackCard({
  item,
  index,
  total,
  progress,
  baseTopPx,
  offsetStepPx,
}: StickyStackCardProps) {
  const isLast = index === total - 1;
  const rangeStart = total > 1 ? index / total : 0;
  const depthBehind = total - 1 - index;

  const targetScale = Math.max(0.84, 1 - depthBehind * 0.07);
  const targetOpacity = Math.max(0.45, 1 - depthBehind * 0.26);

  const scale = useTransform(progress, [rangeStart, 1], [1, targetScale]);
  const opacity = useTransform(progress, [rangeStart, 1], [1, targetOpacity]);

  return (
    <div
      className={cn(
        "sticky w-full flex justify-center",
        !isLast && "pb-[10vh] lg:pb-[16vh]"
      )}
      style={{
        top: `${baseTopPx + index * offsetStepPx}px`,
        zIndex: index + 1,
      }}
    >
      <motion.div
        style={{
          scale: isLast ? 1 : scale,
          opacity: isLast ? 1 : opacity,
          transformOrigin: "center top",
        }}
        className="w-full max-w-[1000px] will-change-transform"
      >
        {item.content}
      </motion.div>
    </div>
  );
}

interface StickyStackProps {
  items: StickyStackItem[];
  className?: string;
  baseTopPx?: number;
  offsetStepPx?: number;
}

function AnimatedStickyStack({
  items,
  className,
  baseTopPx,
  offsetStepPx,
}: Required<Pick<StickyStackProps, "items" | "baseTopPx" | "offsetStepPx">> & {
  className?: string;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  return (
    <div
      ref={containerRef}
      className={cn("relative flex flex-col gap-6 items-center", className)}
    >
      {items.map((item, index) => (
        <StickyStackCard
          key={item.id}
          item={item}
          index={index}
          total={items.length}
          progress={scrollYProgress}
          baseTopPx={baseTopPx}
          offsetStepPx={offsetStepPx}
        />
      ))}
    </div>
  );
}

export function StickyStack({
  items,
  className,
  baseTopPx = 96,
  offsetStepPx = 24,
}: StickyStackProps) {
  const canUseDesktopMotion = useDesktopMotion();
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return (
      <div className={cn("flex flex-col gap-5 items-center", className)}>
        {items.map((item) => (
          <div key={item.id} className="w-full max-w-[1000px]">
            {item.content}
          </div>
        ))}
      </div>
    );
  }

  const effectiveBaseTopPx = canUseDesktopMotion ? baseTopPx : 72;
  const effectiveOffsetStepPx = canUseDesktopMotion ? offsetStepPx : 14;

  return (
    <AnimatedStickyStack
      items={items}
      className={className}
      baseTopPx={effectiveBaseTopPx}
      offsetStepPx={effectiveOffsetStepPx}
    />
  );
}