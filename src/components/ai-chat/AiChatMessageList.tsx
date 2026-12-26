"use client";

import { useEffect, useRef } from "react";
import { CheckCircle2, Loader2, ShieldAlert, Sparkles } from "lucide-react";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { CompareProductMiniCards } from "@/components/ai-chat/CompareProductMiniCards";
import {
  aiActionSchema,
  aiProductSummarySchema,
  type AiAction,
  type AiProductSummary,
} from "@/validations/ai";

export const chatDisplayMessageSchema = z.object({
  id: z.string().min(1),
  role: z.enum(["user", "assistant"]),
  text: z.string().min(1),
  isWarning: z.boolean().optional(),
  products: z.array(aiProductSummarySchema).default([]),
  reasonsByProductId: z.record(z.string(), z.string()).optional(),
  pendingCheckout: aiActionSchema.nullable().optional(),
});

export const chatDisplayListSchema = z.array(chatDisplayMessageSchema);
export type ChatDisplayMessage = z.infer<typeof chatDisplayMessageSchema>;

interface AiChatMessageListProps {
  messages: ChatDisplayMessage[];
  isSending: boolean;
  canBuy: boolean;
  onSelectPrompt: (prompt: string) => void;
  onOpenProduct: (slug: string) => void;
  onAddToCart: (product: AiProductSummary) => void;
  onConfirmCheckout: (messageId: string, action: AiAction) => void;
  onCancelCheckout: (messageId: string) => void;
}

const STARTER_PROMPTS = [
  "SaaS landing page template under ৳1500",
  "Compare top UI kits by rating & price",
  "Minimal Next.js starter with clean code",
] as const;

function FormattedReplyText({
  text,
  isUser,
}: {
  text: string;
  isUser: boolean;
}) {
  const lines = text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);

  if (lines.length <= 1) {
    return <p className="whitespace-pre-line break-words">{text}</p>;
  }

  return (
    <div className="space-y-1.5">
      {lines.map((line, index) => {
        const bulletMatch = line.match(/^(?:[•\-*]|\d+\.)\s+(.*)$/);
        if (bulletMatch?.[1]) {
          return (
            <div
              key={`${index}-${line.slice(0, 12)}`}
              className="flex items-start gap-2 pl-0.5"
            >
              <span
                className={
                  isUser
                    ? "mt-1.5 size-1.5 shrink-0 rounded-full bg-volt"
                    : "mt-1.5 size-1.5 shrink-0 rounded-full bg-iris"
                }
              />
              <span className="break-words">{bulletMatch[1]}</span>
            </div>
          );
        }

        return (
          <p key={`${index}-${line.slice(0, 12)}`} className="break-words">
            {line}
          </p>
        );
      })}
    </div>
  );
}

export function AiChatMessageList({
  messages,
  isSending,
  canBuy,
  onSelectPrompt,
  onOpenProduct,
  onAddToCart,
  onConfirmCheckout,
  onCancelCheckout,
}: AiChatMessageListProps) {
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, isSending]);

  if (messages.length === 0 && !isSending) {
    return (
      <div className="flex flex-1 flex-col justify-center space-y-3 overflow-y-auto p-4 text-center">
        <div className="mx-auto flex size-10 shrink-0 items-center justify-center rounded-full bg-volt text-midnight">
          <Sparkles className="size-5" />
        </div>
        <div>
          <p className="text-sm font-bold text-midnight">
            How can I help you shop today?
          </p>
          <p className="mt-1 text-xs text-slate">
            Describe your project, budget in ৳ BDT, or ask to compare approved
            digital assets.
          </p>
        </div>

        <div className="space-y-2 pt-2 text-left">
          {STARTER_PROMPTS.map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => onSelectPrompt(prompt)}
              className="w-full min-h-10 rounded-xl border border-fog bg-snow px-3.5 py-2.5 text-left text-xs font-medium text-midnight transition-colors hover:border-midnight hover:bg-chalk cursor-pointer"
            >
              {prompt}
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 space-y-3 overflow-y-auto p-3.5">
      {messages.map((msg) => {
        const isUser = msg.role === "user";

        return (
          <div
            key={msg.id}
            className={isUser ? "flex justify-end" : "flex justify-start"}
          >
            <div
              className={
                isUser
                  ? "max-w-[85%] rounded-2xl rounded-br-xs bg-midnight px-3.5 py-2.5 text-xs leading-relaxed text-white"
                  : msg.isWarning
                    ? "w-full rounded-2xl rounded-bl-xs border border-error/30 bg-error-tint px-3.5 py-2.5 text-xs leading-relaxed text-error"
                    : "w-full rounded-2xl rounded-bl-xs border border-fog bg-chalk px-3.5 py-2.5 text-xs leading-relaxed text-midnight"
              }
            >
              <div className="flex items-start gap-2">
                {msg.isWarning ? (
                  <ShieldAlert className="mt-0.5 size-4 shrink-0 text-error" />
                ) : null}
                <div className="min-w-0 flex-1">
                  <FormattedReplyText text={msg.text} isUser={isUser} />
                </div>
              </div>

              <CompareProductMiniCards
                products={msg.products}
                reasonsByProductId={msg.reasonsByProductId}
                canBuy={canBuy}
                onOpenProduct={onOpenProduct}
                onAddToCart={onAddToCart}
              />

              {msg.pendingCheckout &&
              msg.pendingCheckout.type === "GO_CHECKOUT" ? (
                <div className="mt-3 rounded-xl border border-volt-deep/30 bg-volt/25 p-2.5">
                  <p className="text-[11px] font-semibold text-midnight">
                    Ready to review your order on Checkout? Payment runs safely
                    on Stripe.
                  </p>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <Button
                      type="button"
                      size="sm"
                      className="h-9 sm:h-7 px-3.5 text-xs sm:text-[11px]"
                      onClick={() =>
                        onConfirmCheckout(msg.id, msg.pendingCheckout!)
                      }
                    >
                      <CheckCircle2 className="size-3.5" />
                      Confirm &amp; Checkout
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="h-9 sm:h-7 px-3 text-xs sm:text-[11px]"
                      onClick={() => onCancelCheckout(msg.id)}
                    >
                      Not now
                    </Button>
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        );
      })}

      {isSending ? (
        <div className="flex justify-start">
          <div className="inline-flex items-center gap-2 rounded-2xl rounded-bl-xs border border-fog bg-chalk px-3.5 py-2.5 text-xs font-medium text-slate">
            <Loader2 className="size-3.5 animate-spin text-iris" />
            Checking approved catalog...
          </div>
        </div>
      ) : null}

      <div ref={bottomRef} />
    </div>
  );
}