"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  Check,
  CheckCircle2,
  Copy,
  Loader2,
  Lock,
  LogIn,
  ShieldAlert,
  Sparkles,
  Tag,
} from "lucide-react";
import { z } from "zod";
import { CompareProductMiniCards } from "@/components/ai-chat/CompareProductMiniCards";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  aiActionSchema,
  aiProductSummarySchema,
  lockedFeatureSchema,
  recommendedCouponSchema,
  type AiAction,
  type AiProductSummary,
  type LockedFeatureType,
} from "@/validations/ai";

export const chatDisplayMessageSchema = z.object({
  id: z.string().min(1),
  role: z.enum(["user", "assistant"]),
  text: z.string().min(1),
  isWarning: z.boolean().optional(),
  products: z.array(aiProductSummarySchema).default([]),
  reasonsByProductId: z.record(z.string(), z.string()).optional(),
  pendingCheckout: aiActionSchema.nullable().optional(),
  lockedFeature: lockedFeatureSchema.nullable().optional(),
  recommendedCoupon: recommendedCouponSchema.nullable().optional(),
});

export const chatDisplayListSchema = z.array(chatDisplayMessageSchema);
export type ChatDisplayMessage = z.infer<typeof chatDisplayMessageSchema>;

interface AiChatMessageListProps {
  messages: ChatDisplayMessage[];
  isSending: boolean;
  isAuthenticated: boolean;
  canBuy: boolean;
  currentProductSlug?: string;
  loginHref: string;
  cartProductIds: string[];
  isWishlisted: (productId: string) => boolean;
  onSelectPrompt: (prompt: string) => void;
  onOpenProduct: (slug: string, title?: string) => void;
  onAddToCart: (product: AiProductSummary) => void;
  onToggleWishlist: (product: AiProductSummary) => void;
  onLockedAction: (feature: LockedFeatureType, productTitle?: string) => void;
  onConfirmCheckout: (messageId: string, action: AiAction) => void;
  onCancelCheckout: (messageId: string) => void;
}

const LOCKED_FEATURE_TITLES: Record<LockedFeatureType, string> = {
  CART: "Cart Actions Locked",
  WISHLIST: "Wishlist Saving Locked",
  COMPARE: "Side-by-Side Compare Locked",
  CHECKOUT: "Direct Checkout Locked",
  ORDERS: "Orders & Updates Locked",
  COUPONS: "Promo Coupons Locked",
};

function getStarterPrompts(
  isAuthenticated: boolean,
  canBuy: boolean,
  hasProductSlug: boolean
): readonly string[] {
  if (hasProductSlug) {
    if (!isAuthenticated) {
      return [
        "Summarize this product's key features",
        "Show similar templates under ৳1500",
        "Who is this asset best suited for?",
      ];
    }

    return canBuy
      ? [
          "Summarize this product & latest version",
          "Compare this with similar alternatives",
          "Any active coupon for this purchase?",
        ]
      : [
          "Summarize this product & latest version",
          "Compare this with similar alternatives",
          "Show similar assets under ৳1500",
        ];
  }

  if (!isAuthenticated) {
    return [
      "SaaS landing page template under ৳1500",
      "Best rated UI kits on PixelMart",
      "Show Figma assets on Explore page",
    ];
  }

  return canBuy
    ? [
        "Compare top 2 UI kits by rating & price",
        "Any active discount coupon codes right now?",
        "Minimal Next.js starter under ৳1500",
      ]
    : [
        "Compare top 2 UI kits by rating & price",
        "Show top selling assets across categories",
        "Minimal Next.js starter under ৳1500",
      ];
}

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
  isAuthenticated,
  canBuy,
  currentProductSlug,
  loginHref,
  cartProductIds,
  isWishlisted,
  onSelectPrompt,
  onOpenProduct,
  onAddToCart,
  onToggleWishlist,
  onLockedAction,
  onConfirmCheckout,
  onCancelCheckout,
}: AiChatMessageListProps) {
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, isSending]);

  async function handleCopyCoupon(code: string) {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(code);
      setTimeout(() => setCopiedCode(null), 2000);
    } catch {
      // Ignore clipboard failures on restricted environments
    }
  }

  const starterPrompts = getStarterPrompts(
    isAuthenticated,
    canBuy,
    Boolean(currentProductSlug)
  );

  if (messages.length === 0 && !isSending) {
    return (
      <div className="flex flex-1 flex-col justify-center space-y-3 overflow-y-auto p-4 text-center">
        <div className="mx-auto flex size-10 shrink-0 items-center justify-center rounded-full bg-volt text-midnight">
          <Sparkles className="size-5" />
        </div>
        <div>
          <p className="text-sm font-bold text-midnight">
            {currentProductSlug
              ? "Ask about this digital asset"
              : "How can I help you today?"}
          </p>
          <p className="mt-1 text-xs text-slate">
            {!isAuthenticated
              ? "Discover approved products by stack or budget in ৳ BDT. Sign in to unlock Cart, Wishlist & Compare."
              : canBuy
                ? "Compare bundles, check coupons, manage cart & wishlist, or explore products."
                : "Inspect catalog specs and compare approved products. Cart & Wishlist are Buyer-only."}
          </p>
        </div>

        <div className="space-y-2 pt-2 text-left">
          {starterPrompts.map((prompt) => (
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

              {msg.recommendedCoupon ? (
                <div className="mt-2.5 flex items-center justify-between gap-2 rounded-xl border border-iris/30 bg-lilac/50 px-3 py-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <Tag className="size-3.5 shrink-0 text-iris" />
                      <span className="font-mono text-xs font-extrabold tracking-wide text-midnight">
                        {msg.recommendedCoupon.code}
                      </span>
                      <span className="rounded-full bg-volt px-2 py-0.5 text-[10px] font-bold text-on-volt">
                        {msg.recommendedCoupon.discountPercent}% OFF
                      </span>
                    </div>
                    {msg.recommendedCoupon.minSubtotalBdt > 0 ? (
                      <p className="mt-0.5 text-[10px] text-slate">
                        Min order ৳{msg.recommendedCoupon.minSubtotalBdt}
                      </p>
                    ) : null}
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="h-8 px-2.5 text-[11px] shrink-0"
                    onClick={() =>
                      void handleCopyCoupon(msg.recommendedCoupon!.code)
                    }
                  >
                    {copiedCode === msg.recommendedCoupon.code ? (
                      <>
                        <Check className="size-3 text-emerald-700" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="size-3" />
                        Copy
                      </>
                    )}
                  </Button>
                </div>
              ) : null}

              <CompareProductMiniCards
                products={msg.products}
                reasonsByProductId={msg.reasonsByProductId}
                isAuthenticated={isAuthenticated}
                canBuy={canBuy}
                cartProductIds={cartProductIds}
                isWishlisted={isWishlisted}
                onOpenProduct={onOpenProduct}
                onAddToCart={onAddToCart}
                onToggleWishlist={onToggleWishlist}
                onLockedAction={onLockedAction}
              />

              {msg.lockedFeature ? (
                <div className="mt-3 rounded-xl border border-fog bg-snow p-3">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-midnight">
                    <Lock className="size-3.5 text-iris" />
                    <span>{LOCKED_FEATURE_TITLES[msg.lockedFeature]}</span>
                  </div>
                  <p className="mt-1 text-[11px] text-slate">
                    Sign in to your Buyer account to unlock this feature—your
                    current chat stays saved.
                  </p>
                  <div className="mt-2.5">
                    <Link
                      href={loginHref}
                      className={buttonVariants({
                        variant: "default",
                        size: "sm",
                        className: "h-9 sm:h-7 px-3.5 text-xs sm:text-[11px]",
                      })}
                    >
                      <LogIn className="size-3.5" />
                      Sign in to Unlock
                    </Link>
                  </div>
                </div>
              ) : null}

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