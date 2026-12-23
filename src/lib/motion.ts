import type { Variants } from "motion/react";

export const DURATION = {
  micro: 0.15,
  standard: 0.25,
  expressive: 0.45,
  reveal: 0.5,
} as const;

export const EASE_PIXEL = [0.16, 1, 0.3, 1] as const;

export const SPRING_UI = {
  type: "spring",
  stiffness: 320,
  damping: 28,
} as const;

export const SPRING_SNAPPY = {
  type: "spring",
  stiffness: 380,
  damping: 32,
} as const;

export const VIEWPORT_ONCE = {
  once: true,
  amount: 0.18,
  margin: "0px 0px -60px 0px",
} as const;

export const STAGGER_GAP = 0.08;

export const fadeUpVariants: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: DURATION.reveal,
      ease: EASE_PIXEL,
    },
  },
};

export const staggerContainerVariants: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: STAGGER_GAP,
    },
  },
};