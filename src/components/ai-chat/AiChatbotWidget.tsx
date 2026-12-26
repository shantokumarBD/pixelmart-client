"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, useSyncExternalStore } from "react";
import {
  HelpCircle,
  LogIn,
  Send,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { chatWithAiAction, recommendProductsAction } from "@/actions/ai";
import {
  AiChatMessageList,
  chatDisplayListSchema,
  type ChatDisplayMessage,
} from "@/components/ai-chat/AiChatMessageList";
import { AiChatbotSpotlight } from "@/components/ai-chat/AiChatbotSpotlight";
import { useCart } from "@/components/cart/CartProvider";
import { useToast } from "@/components/shared/ToastProvider";
import { useWishlist } from "@/components/wishlist/WishlistProvider";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ROUTES } from "@/constants/domain";
import { useEscapeKey } from "@/hooks/useEscapeKey";
import { authClient } from "@/lib/auth/auth-client";
import {
  looksLikeCardNumber,
  toCartItemFromAiProduct,
  type AiAction,
  type AiProductSummary,
} from "@/validations/ai";

const CHAT_STORAGE_KEY = "pixelmart_ai_chat_v1";
const TOUR_STORAGE_KEY = "pixelmart_ai_tour_v1";
const EMPTY_MESSAGES: ChatDisplayMessage[] = [];

const chatListeners = new Set<() => void>();
let cachedChatRaw: string | null = null;
let cachedMessages: ChatDisplayMessage[] = EMPTY_MESSAGES;

function readChatFromSession(): ChatDisplayMessage[] {
  if (typeof window === "undefined") {
    return EMPTY_MESSAGES;
  }

  try {
    const raw = window.sessionStorage.getItem(CHAT_STORAGE_KEY);
    if (raw === cachedChatRaw) {
      return cachedMessages;
    }

    cachedChatRaw = raw;
    if (!raw) {
      cachedMessages = EMPTY_MESSAGES;
      return cachedMessages;
    }

    const parsed = chatDisplayListSchema.safeParse(JSON.parse(raw));
    cachedMessages = parsed.success ? parsed.data.slice(-20) : EMPTY_MESSAGES;
    return cachedMessages;
  } catch {
    cachedMessages = EMPTY_MESSAGES;
    return EMPTY_MESSAGES;
  }
}

function writeChatToSession(nextMessages: ChatDisplayMessage[]): void {
  if (typeof window === "undefined") {
    return;
  }

  const trimmed = nextMessages.slice(-20);
  const serialized = JSON.stringify(trimmed);
  try {
    window.sessionStorage.setItem(CHAT_STORAGE_KEY, serialized);
  } catch {
    // Ignore sessionStorage quota issues
  }

  cachedChatRaw = serialized;
  cachedMessages = trimmed;
  chatListeners.forEach((listener) => listener());
}

function subscribeChatStorage(callback: () => void): () => void {
  chatListeners.add(callback);
  return () => chatListeners.delete(callback);
}

function getServerChatSnapshot(): ChatDisplayMessage[] {
  return EMPTY_MESSAGES;
}

function isHiddenRoute(pathname: string): boolean {
  return (
    pathname.startsWith("/dashboard") ||
    pathname.startsWith("/checkout") ||
    pathname.startsWith("/payment") ||
    pathname.startsWith("/login") ||
    pathname.startsWith("/register")
  );
}

function createMessageId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function formatHistoryForApi(
  messages: ChatDisplayMessage[],
  limit: number
): Array<{ role: "user" | "assistant"; text: string }> {
  return messages
    .filter((m) => !m.isWarning)
    .slice(-limit)
    .map((m) => {
      const shownTitles = m.products.map((p) => p.title).join(", ");
      const combined = shownTitles ? `${m.text} [Shown: ${shownTitles}]` : m.text;
      return {
        role: m.role,
        text: combined.slice(0, 400),
      };
    });
}

export function AiChatbotWidget() {
  const pathname = usePathname();
  const router = useRouter();
  const { addItem, removeItem, openCart, items } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();
  const { showToast } = useToast();
  const { data: session } = authClient.useSession();

  const messages = useSyncExternalStore(
    subscribeChatStorage,
    readChatFromSession,
    getServerChatSnapshot
  );

  const [isOpen, setIsOpen] = useState(false);
  const [showTour, setShowTour] = useState(false);
  const [inputText, setInputText] = useState("");
  const [isSending, setIsSending] = useState(false);

  useEscapeKey(isOpen && !showTour, () => setIsOpen(false));

  if (isHiddenRoute(pathname)) {
    return null;
  }

  const isAuthenticated = Boolean(session?.user);
  const userRole = session?.user?.role;
  const canBuy = !isAuthenticated || userRole === "BUYER";
  const currentProductSlug = pathname.startsWith("/products/")
    ? pathname.slice("/products/".length).split("/")[0]
    : undefined;

  function handleOpenWidget() {
    if (typeof window !== "undefined") {
      const seenTour = window.localStorage.getItem(TOUR_STORAGE_KEY) === "done";
      if (!seenTour) {
        setShowTour(true);
        return;
      }
    }
    setIsOpen(true);
  }

  function handleDismissTour() {
    if (typeof window !== "undefined") {
      window.localStorage.setItem(TOUR_STORAGE_KEY, "done");
    }
    setShowTour(false);
  }

  function handleAddToCart(product: AiProductSummary) {
    if (!canBuy) {
      showToast({
        title: "Buyer account required",
        description: `Signed in as ${userRole ?? "staff"}. Switch to a Buyer account to purchase.`,
        tone: "warning",
      });
      return;
    }

    const status = addItem(toCartItemFromAiProduct(product));
    setIsOpen(false);
    openCart();
    showToast({
      title: status === "added" ? "Added to cart" : "Already in cart",
      description: product.title,
      tone: status === "added" ? "success" : "info",
    });
  }

  function handleOpenProduct(slug: string, title?: string) {
    setIsOpen(false);
    showToast({
      title: "Opening product page",
      description: title ?? slug,
      tone: "info",
    });
    router.push(ROUTES.productDetails(slug));
  }

  function handleNavigatePage(href: string, label: string) {
    setIsOpen(false);
    showToast({
      title: `Opening ${label}`,
      tone: "info",
    });
    router.push(href);
  }

  function handleWhitelistedAction(
    action: AiAction,
    products: AiProductSummary[]
  ) {
    if (action.type === "NAVIGATE_HOME") {
      handleNavigatePage(ROUTES.home, "Home");
      return;
    }

    if (action.type === "NAVIGATE_ABOUT") {
      handleNavigatePage("/about", "About");
      return;
    }

    if (action.type === "NAVIGATE_CONTACT") {
      handleNavigatePage("/contact", "Contact");
      return;
    }

    if (action.type === "NAVIGATE_EXPLORE") {
      handleNavigatePage(ROUTES.explore, "Explore Products");
      return;
    }

    if (action.type === "NAVIGATE_PRODUCT" && action.slug) {
      handleOpenProduct(action.slug, action.title);
      return;
    }

    if (action.type === "ADD_TO_CART" && action.productId) {
      const matched = products.find((p) => p._id === action.productId);
      if (matched) {
        handleAddToCart(matched);
      }
      return;
    }

    if (action.type === "REMOVE_FROM_CART" && action.productId) {
      const inCart = items.find((item) => item.productId === action.productId);
      if (!inCart) {
        showToast({
          title: "Not in cart",
          description: action.title ?? "This product is not in your cart.",
          tone: "info",
        });
        return;
      }
      removeItem(action.productId);
      showToast({
        title: "Removed from cart",
        description: inCart.title,
        tone: "info",
      });
      return;
    }

    if (
      (action.type === "ADD_TO_WISHLIST" ||
        action.type === "REMOVE_FROM_WISHLIST") &&
      action.productId
    ) {
      if (!isAuthenticated || userRole !== "BUYER") {
        showToast({
          title: "Buyer account required",
          description: "Please sign in as a Buyer to manage your wishlist.",
          tone: "warning",
        });
        return;
      }

      const saved = isWishlisted(action.productId);
      const label = action.title ?? "Product";

      if (action.type === "ADD_TO_WISHLIST") {
        if (saved) {
          showToast({
            title: "Already in wishlist",
            description: label,
            tone: "info",
          });
          return;
        }
        void toggleWishlist(action.productId, label);
        return;
      }

      if (!saved) {
        showToast({
          title: "Not in wishlist",
          description: label,
          tone: "info",
        });
        return;
      }
      void toggleWishlist(action.productId, label);
    }
  }

  function handleConfirmCheckout(messageId: string, action: AiAction) {
    if (!canBuy) {
      showToast({
        title: "Buyer account required",
        description: "Only Buyer accounts can complete purchases on PixelMart.",
        tone: "warning",
      });
      return;
    }

    if (
      action.productId &&
      !items.some((item) => item.productId === action.productId)
    ) {
      const targetMsg = messages.find((m) => m.id === messageId);
      const matched = targetMsg?.products.find((p) => p._id === action.productId);
      if (matched) {
        addItem(toCartItemFromAiProduct(matched));
      }
    }

    const updated = messages.map((msg) =>
      msg.id === messageId ? { ...msg, pendingCheckout: null } : msg
    );
    writeChatToSession(updated);
    setIsOpen(false);
    router.push(ROUTES.checkout);
  }

  function handleCancelCheckout(messageId: string) {
    const updated = messages.map((msg) =>
      msg.id === messageId ? { ...msg, pendingCheckout: null } : msg
    );
    writeChatToSession(updated);
  }

  async function sendMessage(rawText: string) {
    const trimmed = rawText.trim();
    if (!trimmed || isSending) return;

    if (looksLikeCardNumber(trimmed)) {
      const warningMsg: ChatDisplayMessage = {
        id: createMessageId(),
        role: "assistant",
        isWarning: true,
        text: "কার্ড তথ্য এখানে দেবেন না, Stripe-এর পাতায় দিন। (Never enter card details in chat—all payments happen securely on Stripe Checkout.)",
        products: [],
      };
      writeChatToSession([...messages, warningMsg]);
      setInputText("");
      return;
    }

    const userMsg: ChatDisplayMessage = {
      id: createMessageId(),
      role: "user",
      text: trimmed,
      products: [],
    };
    const nextWithUser = [...messages, userMsg];
    writeChatToSession(nextWithUser);
    setInputText("");
    setIsSending(true);

    try {
      if (!isAuthenticated) {
        const guestHistory = formatHistoryForApi(messages, 6);
        const res = await recommendProductsAction(trimmed, guestHistory);
        if (!res.success) {
          writeChatToSession([
            ...nextWithUser,
            {
              id: createMessageId(),
              role: "assistant",
              isWarning: true,
              text: res.message,
              products: [],
            },
          ]);
          return;
        }

        const reasonsMap: Record<string, string> = {};
        const products = res.data.recommendations.map((rec) => {
          reasonsMap[rec.product._id] = rec.reason;
          return rec.product;
        });

        handleWhitelistedAction(res.data.action, products);

        const replyText =
          res.data.replyText ??
          (products.length > 0
            ? `Found ${products.length} matching approved product${products.length > 1 ? "s" : ""}.`
            : "Could not find a match for that query.");

        writeChatToSession([
          ...nextWithUser,
          {
            id: createMessageId(),
            role: "assistant",
            text: replyText,
            products,
            reasonsByProductId: reasonsMap,
          },
        ]);
        return;
      }

      const historyPayload = formatHistoryForApi(messages, 10);

      const res = await chatWithAiAction({
        message: trimmed,
        history: historyPayload,
        currentProductSlug,
      });

      if (!res.success) {
        writeChatToSession([
          ...nextWithUser,
          {
            id: createMessageId(),
            role: "assistant",
            isWarning: true,
            text: res.message,
            products: [],
          },
        ]);
        return;
      }

      const { replyText, comparedProducts, action } = res.data;

      handleWhitelistedAction(action, comparedProducts);

      writeChatToSession([
        ...nextWithUser,
        {
          id: createMessageId(),
          role: "assistant",
          text: replyText,
          products: comparedProducts,
          pendingCheckout: action.type === "GO_CHECKOUT" ? action : null,
        },
      ]);
    } finally {
      setIsSending(false);
    }
  }

  return (
    <>
      <AiChatbotSpotlight
        open={showTour}
        onDismiss={handleDismissTour}
        onOpenChat={() => setIsOpen(true)}
      />

      {isOpen ? (
        <Card className="fixed bottom-20 right-4 z-50 flex h-[min(560px,calc(100dvh-6.25rem))] w-[calc(100vw-2rem)] flex-col gap-0 overflow-hidden border-fog bg-snow py-0 shadow-2xl sm:right-5 sm:w-[400px]">
          <div className="flex shrink-0 items-center justify-between gap-2 border-b border-fog bg-midnight px-4 py-3 text-white">
            <div className="flex items-center gap-2 min-w-0">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-volt text-midnight">
                <Sparkles className="size-4" />
              </span>
              <div className="min-w-0">
                <p className="text-sm font-bold leading-tight truncate">
                  PixelMart AI Assistant
                </p>
                <p className="text-[11px] text-chalk/75 truncate">
                  {isAuthenticated
                    ? "Compare & smart shopping active"
                    : "Guest finder active"}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                className="text-chalk hover:bg-white/10 hover:text-white"
                aria-label="Replay AI tour"
                onClick={() => setShowTour(true)}
              >
                <HelpCircle className="size-4" />
              </Button>
              {messages.length > 0 ? (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  className="text-chalk hover:bg-white/10 hover:text-white"
                  aria-label="Clear chat history"
                  onClick={() => writeChatToSession([])}
                >
                  <Trash2 className="size-4" />
                </Button>
              ) : null}
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                className="text-chalk hover:bg-white/10 hover:text-white"
                aria-label="Close AI assistant"
                onClick={() => setIsOpen(false)}
              >
                <X className="size-4" />
              </Button>
            </div>
          </div>

          {!isAuthenticated ? (
            <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-fog bg-chalk px-3.5 py-2 text-xs text-slate">
              <span>Sign in for multi-turn compare &amp; actions</span>
              <Link
                href={ROUTES.login}
                className={buttonVariants({
                  variant: "outline",
                  size: "sm",
                  className: "h-9 sm:h-7 px-3 text-xs sm:text-[11px]",
                })}
                onClick={() => setIsOpen(false)}
              >
                <LogIn className="size-3.5" />
                Sign in
              </Link>
            </div>
          ) : null}

          <AiChatMessageList
            messages={messages}
            isSending={isSending}
            canBuy={canBuy}
            onSelectPrompt={(prompt) => void sendMessage(prompt)}
            onOpenProduct={(slug) => handleOpenProduct(slug)}
            onAddToCart={handleAddToCart}
            onConfirmCheckout={handleConfirmCheckout}
            onCancelCheckout={handleCancelCheckout}
          />

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void sendMessage(inputText);
            }}
            className="flex shrink-0 items-center gap-2 border-t border-fog bg-snow p-3"
          >
            <Input
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder={
                isAuthenticated
                  ? "Ask, compare, or say add to cart..."
                  : "Ask anything about PixelMart products..."
              }
              maxLength={400}
              disabled={isSending}
              className="h-10 rounded-full text-xs"
              aria-label="Ask PixelMart AI Assistant"
            />
            <Button
              type="submit"
              size="icon-sm"
              disabled={isSending || inputText.trim().length < 2}
              aria-label="Send AI message"
              className="size-10 shrink-0"
            >
              <Send className="size-4" />
            </Button>
          </form>
        </Card>
      ) : null}

      <div className="fixed bottom-4 right-4 sm:bottom-5 sm:right-5 z-30">
        <Button
          type="button"
          size="default"
          onClick={isOpen ? () => setIsOpen(false) : handleOpenWidget}
          className="shadow-lg"
          aria-expanded={isOpen}
          aria-label="Toggle PixelMart AI Assistant"
        >
          {isOpen ? (
            <>
              <X className="size-4" />
              Close AI
            </>
          ) : (
            <>
              <Sparkles className="size-4" />
              Ask AI
            </>
          )}
        </Button>
      </div>
    </>
  );
}