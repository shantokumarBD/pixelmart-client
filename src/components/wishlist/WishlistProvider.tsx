"use client";

import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  fetchMyWishlistAction,
  toggleWishlistAction,
} from "@/actions/wishlist";
import { useToast } from "@/components/shared/ToastProvider";
import { authClient } from "@/lib/auth/auth-client";

interface SessionUser {
  id?: string;
  role?: string | null;
}

interface WishlistContextValue {
  isWishlisted: (productId: string) => boolean;
  isPending: (productId: string) => boolean;
  toggleWishlist: (productId: string, title: string) => Promise<void>;
}

const WishlistContext = createContext<WishlistContextValue | null>(null);

export function WishlistProvider({ children }: { children: ReactNode }) {
  const { showToast } = useToast();
  const { data: session } = authClient.useSession();
  const user = session?.user as SessionUser | undefined;
  const buyerId = user?.role === "BUYER" && user.id ? user.id : null;

  const [wishlistState, setWishlistState] = useState<{
    buyerId: string | null;
    ids: string[];
  }>({ buyerId: null, ids: [] });
  const [pendingIds, setPendingIds] = useState<string[]>([]);
  const pendingRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    if (!buyerId) {
      return;
    }

    let active = true;
    fetchMyWishlistAction().then((res) => {
      if (active && res.success) {
        setWishlistState({ buyerId, ids: res.wishlistIds });
      }
    });

    return () => {
      active = false;
    };
  }, [buyerId]);

  const activeIds =
    buyerId && wishlistState.buyerId === buyerId ? wishlistState.ids : [];

  function isWishlisted(productId: string): boolean {
    return activeIds.includes(productId);
  }

  function isPending(productId: string): boolean {
    return pendingIds.includes(productId);
  }

  async function toggleWishlist(
    productId: string,
    title: string
  ): Promise<void> {
    if (!buyerId || pendingRef.current.has(productId)) return;

    const currentlySaved = activeIds.includes(productId);
    const nextSaved = !currentlySaved;

    pendingRef.current.add(productId);
    setPendingIds((prev) =>
      prev.includes(productId) ? prev : [...prev, productId]
    );

    // Optimistic update: change heart immediately without waiting for cold-start latency
    setWishlistState((prev) => {
      const baseIds = prev.buyerId === buyerId ? prev.ids : [];
      const nextIds = nextSaved
        ? Array.from(new Set([...baseIds, productId]))
        : baseIds.filter((id) => id !== productId);
      return { buyerId, ids: nextIds };
    });

    showToast({
      title: nextSaved ? "Saved to wishlist" : "Removed from wishlist",
      description: title,
      tone: nextSaved ? "success" : "info",
    });

    try {
      const res = await toggleWishlistAction(productId, currentlySaved);
      if (!res.success) {
        // Revert optimistic update if server request failed
        setWishlistState((prev) => {
          const baseIds = prev.buyerId === buyerId ? prev.ids : [];
          const revertedIds = currentlySaved
            ? Array.from(new Set([...baseIds, productId]))
            : baseIds.filter((id) => id !== productId);
          return { buyerId, ids: revertedIds };
        });
        showToast({
          title: "Wishlist update failed",
          description: res.message,
          tone: "error",
        });
        return;
      }

      setWishlistState({ buyerId, ids: res.wishlist });
    } finally {
      pendingRef.current.delete(productId);
      setPendingIds((prev) => prev.filter((id) => id !== productId));
    }
  }

  return (
    <WishlistContext.Provider
      value={{ isWishlisted, isPending, toggleWishlist }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist(): WishlistContextValue {
  const ctx = useContext(WishlistContext);
  if (!ctx) {
    throw new Error("useWishlist must be used within WishlistProvider");
  }
  return ctx;
}