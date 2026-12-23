"use client";

import { useRef, type ReactNode } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import { useDesktopMotion } from "@/hooks/useDesktopMotion";
import { cn } from "@/lib/utils";

interface PerspectiveStageProps {
  leftColumn: ReactNode;
  rightColumn: ReactNode;
  className?: string;
}

export function PerspectiveStage({
  leftColumn,
  rightColumn,
  className,
}: PerspectiveStageProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const canUseDesktopMotion = useDesktopMotion();

  const { scrollYProgress } = useScroll({
    target: stageRef,
    offset: ["start 92%", "end 20%"],
  });

  const rotateX = useTransform(scrollYProgress, [0, 0.45, 1], [18, 0, 0]);
  const scale = useTransform(scrollYProgress, [0, 0.45, 1], [0.88, 1, 1]);
  const opacity = useTransform(scrollYProgress, [0, 0.3, 1], [0.45, 1, 1]);
  const leftY = useTransform(scrollYProgress, [0, 1], [44, -28]);
  const rightY = useTransform(scrollYProgress, [0, 1], [-24, 36]);

  return (
    <div ref={stageRef} className={cn("[perspective:1200px]", className)}>
      <motion.div
        style={
          canUseDesktopMotion
            ? {
                rotateX,
                scale,
                opacity,
                transformOrigin: "center top",
              }
            : undefined
        }
        className="grid grid-cols-1 sm:grid-cols-2 gap-6 items-start will-change-transform"
      >
        <motion.div
          style={canUseDesktopMotion ? { y: leftY } : undefined}
          className="flex flex-col gap-6 will-change-transform"
        >
          {leftColumn}
        </motion.div>

        <motion.div
          style={canUseDesktopMotion ? { y: rightY } : undefined}
          className="flex flex-col gap-6 lg:mt-10 will-change-transform"
        >
          {rightColumn}
        </motion.div>
      </motion.div>
    </div>
  );
}