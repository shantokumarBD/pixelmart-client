"use client";

import { useCallback, useSyncExternalStore } from "react";
import { z } from "zod";

const COMPARE_STORAGE_KEY = "pixelmart_compare_ids_v1";
const MAX_COMPARE_ITEMS = 3;
const EMPTY_IDS: string[] = [];

const idArraySchema = z.array(z.string().min(1)).max(MAX_COMPARE_ITEMS);
const listeners = new Set<() => void>();
let cachedRaw: string | null = null;
let cachedIds: string[] = EMPTY_IDS;

function readCompareIds(): string[] {
  if (typeof window === "undefined") {
    return EMPTY_IDS;
  }

  try {
    const raw = window.localStorage.getItem(COMPARE_STORAGE_KEY);
    if (raw === cachedRaw) {
      return cachedIds;
    }

    cachedRaw = raw;
    if (!raw) {
      cachedIds = EMPTY_IDS;
      return cachedIds;
    }

    const parsed = idArraySchema.safeParse(JSON.parse(raw));
    cachedIds = parsed.success ? parsed.data : EMPTY_IDS;
    return cachedIds;
  } catch {
    cachedIds = EMPTY_IDS;
    return EMPTY_IDS;
  }
}

function writeCompareIds(nextIds: string[]): void {
  if (typeof window === "undefined") {
    return;
  }

  const trimmed = nextIds.slice(0, MAX_COMPARE_ITEMS);
  const serialized = JSON.stringify(trimmed);
  try {
    window.localStorage.setItem(COMPARE_STORAGE_KEY, serialized);
  } catch {
    // Ignore storage errors
  }

  cachedRaw = serialized;
  cachedIds = trimmed;
  listeners.forEach((listener) => listener());
}

function subscribeCompare(callback: () => void): () => void {
  listeners.add(callback);
  return () => listeners.delete(callback);
}

function getServerSnapshot(): string[] {
  return EMPTY_IDS;
}

export function useCompareList() {
  const compareIds = useSyncExternalStore(
    subscribeCompare,
    readCompareIds,
    getServerSnapshot
  );

  const toggleCompare = useCallback(
    (productId: string): "added" | "removed" | "full" => {
      const current = readCompareIds();
      if (current.includes(productId)) {
        writeCompareIds(current.filter((id) => id !== productId));
        return "removed";
      }
      if (current.length >= MAX_COMPARE_ITEMS) {
        return "full";
      }
      writeCompareIds([...current, productId]);
      return "added";
    },
    []
  );

  const removeCompare = useCallback((productId: string) => {
    const current = readCompareIds();
    writeCompareIds(current.filter((id) => id !== productId));
  }, []);

  const clearCompare = useCallback(() => {
    writeCompareIds(EMPTY_IDS);
  }, []);

  return {
    compareIds,
    toggleCompare,
    removeCompare,
    clearCompare,
  };
}