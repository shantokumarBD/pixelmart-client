"use client";

import { useRef, type ReactNode } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import { useDesktopMotion } from "@/hooks/useDesktopMotion";
import { cn } from "@/lib/utils";

interface CurtainPortalProps {
  leftWord: string;
  rightWord: string;
  children: ReactNode;
  className?: string;
}

function DesktopCurtainPortal({
  leftWord,
  rightWord,
  children,
  className,
}: CurtainPortalProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);

  const { scrollYProgress } = useScroll({
    target: stageRef,
    offset: ["start 90%", "center 48%"],
  });

  const leftX = useTransform(scrollYProgress, [0, 1], [24, -180]);
  const rightX = useTransform(scrollYProgress, [0, 1], [-24, 180]);
  const curtainOpacity = useTransform(
    scrollYProgress,
    [0, 0.75, 1],
    [0.95, 0.45, 0.16]
  );
  const curtainScale = useTransform(scrollYProgress, [0, 1], [1, 0.74]);
  const portalScale = useTransform(scrollYProgress, [0, 1], [0.85, 1]);
  const portalOpacity = useTransform(
    scrollYProgress,
    [0, 0.35, 1],
    [0.7, 0.92, 1]
  );

  return (
    <div
      ref={stageRef}
      className={cn(
        "relative w-full overflow-x-clip py-4 flex items-center justify-center",
        className
      )}
    >
      <motion.span
        aria-hidden="true"
        style={{
          x: leftX,
          opacity: curtainOpacity,
          scale: curtainScale,
        }}
        className="pointer-events-none select-none font-display font-bold text-[72px] xl:text-[92px] leading-none tracking-tight text-midnight z-20 shrink-0 will-change-transform"
      >
        {leftWord}
      </motion.span>

      <motion.div
        style={{
          scale: portalScale,
          opacity: portalOpacity,
        }}
        className="relative z-10 w-full max-w-[820px] shrink-0 will-change-transform"
      >
        {children}
      </motion.div>

      <motion.span
        aria-hidden="true"
        style={{
          x: rightX,
          opacity: curtainOpacity,
          scale: curtainScale,
        }}
        className="pointer-events-none select-none font-display font-bold text-[72px] xl:text-[92px] leading-none tracking-tight text-midnight z-20 shrink-0 will-change-transform"
      >
        {rightWord}
      </motion.span>
    </div>
  );
}

export function CurtainPortal({
  leftWord,
  rightWord,
  children,
  className,
}: CurtainPortalProps) {
  const canUseDesktopMotion = useDesktopMotion();

  if (!canUseDesktopMotion) {
    return <div className={cn("w-full", className)}>{children}</div>;
  }

  return (
    <DesktopCurtainPortal
      leftWord={leftWord}
      rightWord={rightWord}
      className={className}
    >
      {children}
    </DesktopCurtainPortal>
  );
}