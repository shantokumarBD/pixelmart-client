"use client";

import {
  createContext,
  useCallback,
  useContext,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { cartStorageSchema, type CartItem } from "@/validations/order";

const CART_STORAGE_KEY = "pixelmart_cart_v1";
const EMPTY_CART: CartItem[] = [];

const listeners = new Set<() => void>();
let cachedRaw: string | null = null;
let cachedItems: CartItem[] = EMPTY_CART;

function readCartFromStorage(): CartItem[] {
  if (typeof window === "undefined") {
    return EMPTY_CART;
  }

  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (raw === cachedRaw) {
      return cachedItems;
    }

    cachedRaw = raw;
    if (!raw) {
      cachedItems = EMPTY_CART;
      return cachedItems;
    }

    const parsed = cartStorageSchema.safeParse(JSON.parse(raw));
    cachedItems = parsed.success ? parsed.data : EMPTY_CART;
    return cachedItems;
  } catch {
    cachedItems = EMPTY_CART;
    return EMPTY_CART;
  }
}

function writeCartToStorage(nextItems: CartItem[]): void {
  if (typeof window === "undefined") {
    return;
  }

  const serialized = JSON.stringify(nextItems);
  try {
    window.localStorage.setItem(CART_STORAGE_KEY, serialized);
  } catch {
    // Ignore storage quota errors
  }

  cachedRaw = serialized;
  cachedItems = nextItems;
  listeners.forEach((listener) => listener());
}

function subscribeToCart(callback: () => void): () => void {
  listeners.add(callback);

  function handleStorage(event: StorageEvent) {
    if (event.key === CART_STORAGE_KEY || event.key === null) {
      cachedRaw = null;
      callback();
    }
  }

  if (typeof window !== "undefined") {
    window.addEventListener("storage", handleStorage);
  }

  return () => {
    listeners.delete(callback);
    if (typeof window !== "undefined") {
      window.removeEventListener("storage", handleStorage);
    }
  };
}

function getServerCartSnapshot(): CartItem[] {
  return EMPTY_CART;
}

function subscribeHydration(): () => void {
  return () => {};
}

interface CartContextValue {
  items: CartItem[];
  isHydrated: boolean;
  isOpen: boolean;
  lastRemoved: CartItem | null;
  openCart: () => void;
  closeCart: () => void;
  addItem: (item: CartItem) => "added" | "exists";
  removeItem: (productId: string) => void;
  undoLastRemoved: () => void;
  clearCart: () => void;
  syncItems: (nextItems: CartItem[]) => void;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const items = useSyncExternalStore(
    subscribeToCart,
    readCartFromStorage,
    getServerCartSnapshot
  );
  const isHydrated = useSyncExternalStore(
    subscribeHydration,
    () => true,
    () => false
  );

  const [isOpen, setIsOpen] = useState(false);
  const [lastRemoved, setLastRemoved] = useState<CartItem | null>(null);

  const openCart = useCallback(() => setIsOpen(true), []);
  const closeCart = useCallback(() => {
    setIsOpen(false);
    setLastRemoved(null);
  }, []);

  const addItem = useCallback((item: CartItem): "added" | "exists" => {
    const current = readCartFromStorage();
    if (current.some((existing) => existing.productId === item.productId)) {
      return "exists";
    }
    setLastRemoved(null);
    writeCartToStorage([...current, item]);
    return "added";
  }, []);

  const removeItem = useCallback((productId: string) => {
    const current = readCartFromStorage();
    const removed = current.find((item) => item.productId === productId) ?? null;
    const next = current.filter((item) => item.productId !== productId);
    setLastRemoved(removed);
    writeCartToStorage(next);
  }, []);

  const undoLastRemoved = useCallback(() => {
    if (!lastRemoved) return;
    const current = readCartFromStorage();
    if (!current.some((item) => item.productId === lastRemoved.productId)) {
      writeCartToStorage([lastRemoved, ...current]);
    }
    setLastRemoved(null);
  }, [lastRemoved]);

  const clearCart = useCallback(() => {
    setLastRemoved(null);
    writeCartToStorage(EMPTY_CART);
  }, []);

  const syncItems = useCallback((nextItems: CartItem[]) => {
    writeCartToStorage(nextItems);
  }, []);

  return (
    <CartContext.Provider
      value={{
        items,
        isHydrated,
        isOpen,
        lastRemoved,
        openCart,
        closeCart,
        addItem,
        removeItem,
        undoLastRemoved,
        clearCart,
        syncItems,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart(): CartContextValue {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used inside CartProvider");
  }
  return context;
}