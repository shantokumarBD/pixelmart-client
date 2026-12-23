"use client";

import { useSyncExternalStore } from "react";
import { useReducedMotion } from "motion/react";

const DESKTOP_MEDIA_QUERY = "(min-width: 1024px)";

function subscribeDesktop(onStoreChange: () => void): () => void {
  const media = window.matchMedia(DESKTOP_MEDIA_QUERY);
  media.addEventListener("change", onStoreChange);
  return () => media.removeEventListener("change", onStoreChange);
}

function getDesktopSnapshot(): boolean {
  return window.matchMedia(DESKTOP_MEDIA_QUERY).matches;
}

function getServerSnapshot(): boolean {
  return false;
}

export function useDesktopMotion(): boolean {
  const prefersReducedMotion = useReducedMotion();
  const isDesktop = useSyncExternalStore(
    subscribeDesktop,
    getDesktopSnapshot,
    getServerSnapshot
  );

  return isDesktop && !prefersReducedMotion;
}