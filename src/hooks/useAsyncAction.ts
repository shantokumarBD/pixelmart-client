"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useToast } from "@/components/shared/ToastProvider";

export type ActionResult<T> =
  | { success: true; message: string; data: T }
  | { success: false; message: string };

interface RunActionOptions<T> {
  successTitle: string;
  errorTitle?: string;
  tone?: "success" | "info";
  refresh?: boolean;
  onSuccess?: (data: T) => void;
}

export function useAsyncAction() {
  const router = useRouter();
  const { showToast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function runAction<T>(
    action: () => Promise<ActionResult<T>>,
    options: RunActionOptions<T>
  ): Promise<boolean> {
    if (isSubmitting) return false;

    setIsSubmitting(true);
    const result = await action();
    setIsSubmitting(false);

    if (!result.success) {
      showToast({
        title: options.errorTitle ?? "Action failed",
        description: result.message,
        tone: "error",
      });
      return false;
    }

    options.onSuccess?.(result.data);
    showToast({
      title: options.successTitle,
      description: result.message,
      tone: options.tone ?? "success",
    });

    if (options.refresh !== false) {
      router.refresh();
    }

    return true;
  }

  return { isSubmitting, runAction };
}