"use client";

import { useState } from "react";
import { ShieldCheck, Sparkles, ShoppingBag, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useEscapeKey } from "@/hooks/useEscapeKey";

interface AiChatbotSpotlightProps {
  open: boolean;
  onDismiss: () => void;
  onOpenChat: () => void;
}

const TOUR_STEPS = [
  {
    badge: "Step 1 of 3",
    title: "Ask PixelMart AI Anytime",
    description:
      "Tap the floating AI Assistant button at the bottom-right on any store page to discover digital templates, UI kits, or starter code—even as a free guest.",
    icon: Sparkles,
  },
  {
    badge: "Step 2 of 3",
    title: "Compare Specs Safely",
    description:
      "Sign in to discuss options, compare up to 3 approved assets side-by-side, and check ratings. Never enter credit card numbers in chat—payments only happen on Stripe.",
    icon: ShieldCheck,
  },
  {
    badge: "Step 3 of 3",
    title: "Confirm Before Checkout",
    description:
      "AI can open product pages or add items to your cart, and will always ask you to click an on-screen Confirm button before opening Checkout.",
    icon: ShoppingBag,
  },
] as const;

export function AiChatbotSpotlight({
  open,
  onDismiss,
  onOpenChat,
}: AiChatbotSpotlightProps) {
  const [stepIndex, setStepIndex] = useState(0);

  useEscapeKey(open, onDismiss);

  if (!open) {
    return null;
  }

  const currentStep = TOUR_STEPS[stepIndex] ?? TOUR_STEPS[0];
  const StepIcon = currentStep.icon;
  const isFirst = stepIndex === 0;
  const isLast = stepIndex === TOUR_STEPS.length - 1;

  function handleNext() {
    if (!isLast) {
      setStepIndex((prev) => prev + 1);
      return;
    }
    setStepIndex(0);
    onDismiss();
    onOpenChat();
  }

  function handleSkip() {
    setStepIndex(0);
    onDismiss();
  }

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-midnight/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ai-spotlight-title"
    >
      <Card className="w-full max-w-md border-fog bg-snow shadow-2xl">
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-volt px-3 py-1 text-xs font-bold text-midnight">
              <StepIcon className="size-3.5" />
              {currentStep.badge}
            </span>

            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label="Close AI tour"
              onClick={handleSkip}
            >
              <X className="size-4" />
            </Button>
          </div>

          <div>
            <h2
              id="ai-spotlight-title"
              className="font-heading text-xl font-bold text-midnight"
            >
              {currentStep.title}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate">
              {currentStep.description}
            </p>
          </div>

          <div className="flex items-center justify-between pt-2">
            <div className="flex items-center gap-1.5">
              {TOUR_STEPS.map((step, index) => (
                <span
                  key={step.badge}
                  className={
                    index === stepIndex
                      ? "h-2 w-6 rounded-full bg-midnight transition-all"
                      : "size-2 rounded-full bg-fog transition-all"
                  }
                />
              ))}
            </div>

            <div className="flex items-center gap-2">
              {!isFirst ? (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setStepIndex((prev) => Math.max(0, prev - 1))}
                >
                  Back
                </Button>
              ) : (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={handleSkip}
                >
                  Skip
                </Button>
              )}

              <Button type="button" size="sm" onClick={handleNext}>
                {isLast ? "Open Assistant" : "Next"}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}