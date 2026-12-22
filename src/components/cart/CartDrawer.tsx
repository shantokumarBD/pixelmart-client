"use client";

import Link from "next/link";
import { ArrowRight, Ban, X } from "lucide-react";
import { CartItemRow } from "@/components/cart/CartItemRow";
import { useCart } from "@/components/cart/CartProvider";
import { Button, buttonVariants } from "@/components/ui/button";
import { ROUTES } from "@/constants/domain";
import { useEscapeKey } from "@/hooks/useEscapeKey";
import { authClient } from "@/lib/auth/auth-client";
import { formatPaisa } from "@/lib/format";

interface SessionUser {
  role?: string | null;
}

export function CartDrawer() {
  const {
    items,
    isOpen,
    lastRemoved,
    closeCart,
    removeItem,
    undoLastRemoved,
  } = useCart();
  const { data: session } = authClient.useSession();

  useEscapeKey(isOpen, closeCart);

  if (!isOpen) {
    return null;
  }

  const user = session?.user as SessionUser | undefined;
  const isPurchaseRestricted =
    user?.role === "SELLER" || user?.role === "ADMIN";

  const subtotal = items.reduce((sum, item) => sum + item.regularPrice, 0);
  const finalAmount = items.reduce((sum, item) => sum + item.unitPrice, 0);
  const discountAmount = Math.max(0, subtotal - finalAmount);

  return (
    <>
      <div
        aria-hidden="true"
        onClick={closeCart}
        className="fixed inset-0 bg-midnight/40 z-50"
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="cart-drawer-title"
        className="fixed z-50 bg-snow border-fog flex flex-col justify-between overflow-hidden inset-x-0 bottom-0 h-[88vh] rounded-t-card border-t shadow-[0_-16px_48px_-12px_rgba(11,18,32,0.20)] md:inset-y-0 md:right-0 md:left-auto md:w-[420px] md:h-auto md:rounded-l-card md:rounded-tr-none md:border-t-0 md:border-l md:shadow-[-16px_0_48px_-12px_rgba(11,18,32,0.20)]"
      >
        {/* Mobile Drag Handle */}
        <div
          className="pt-2.5 pb-1 flex justify-center shrink-0 md:hidden"
          aria-hidden="true"
        >
          <span className="w-10 h-1.5 rounded-full bg-fog" />
        </div>

        {/* Drawer Header */}
        <header className="px-4 pt-2 pb-3.5 md:px-6 md:py-5 border-b border-fog flex items-center justify-between shrink-0">
          <h2
            id="cart-drawer-title"
            className="font-h3 text-h3 text-midnight tabular-nums"
          >
            Your cart ({items.length})
          </h2>

          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Close cart drawer"
            onClick={closeCart}
            className="w-11 h-11 md:w-10 md:h-10 bg-chalk hover:bg-fog text-midnight"
          >
            <X size={20} strokeWidth={1.75} aria-hidden="true" />
          </Button>
        </header>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-4 py-3 md:px-6 md:py-5 flex flex-col gap-3 md:gap-4">
          {isPurchaseRestricted ? (
            <div
              role="alert"
              className="rounded-input bg-error-tint border border-error/30 p-3.5 flex items-start gap-2.5"
            >
              <Ban
                size={20}
                strokeWidth={1.75}
                className="text-error shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <div className="flex flex-col gap-0.5">
                <span className="font-label text-label-md text-midnight">
                  {user?.role === "SELLER"
                    ? "Seller accounts cannot purchase"
                    : "Admin accounts cannot purchase"}
                </span>
                <span className="font-caption text-caption text-midnight">
                  Only buyer accounts can place orders. Switch to a buyer
                  account to check out.
                </span>
              </div>
            </div>
          ) : null}

          {lastRemoved ? (
            <div
              role="status"
              className="rounded-input bg-midnight text-snow px-4 py-3 flex items-center justify-between gap-3"
            >
              <span className="font-body text-body-sm truncate">
                Removed {lastRemoved.title}
              </span>
              <button
                type="button"
                onClick={undoLastRemoved}
                className="font-label text-label-md text-volt hover:underline shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-volt rounded"
              >
                Undo
              </button>
            </div>
          ) : null}

          {items.length === 0 ? (
            <div className="flex-1 px-4 py-10 flex flex-col items-center justify-center text-center gap-5">
              <div
                className="w-28 h-28 rounded-card bg-lilac border border-fog flex items-center justify-center relative overflow-hidden"
                aria-hidden="true"
              >
                <div className="absolute top-0 right-0 flex flex-col items-end">
                  <div className="flex">
                    <span className="w-2 h-2 bg-snow" />
                    <span className="w-2 h-2 bg-snow" />
                  </div>
                  <div className="flex">
                    <span className="w-2 h-2 bg-snow" />
                  </div>
                </div>
                <svg width="56" height="56" viewBox="0 0 56 56" fill="none">
                  <rect
                    x="8"
                    y="18"
                    width="40"
                    height="30"
                    rx="6"
                    fill="#FFFFFF"
                    stroke="#0B1220"
                    strokeWidth="2"
                  />
                  <path
                    d="M14 18L20 10H36L42 18"
                    stroke="#0B1220"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <rect x="20" y="26" width="8" height="8" fill="#C8F23D" />
                  <rect x="28" y="26" width="8" height="8" fill="#0B1220" />
                  <rect x="28" y="34" width="8" height="8" fill="#4A44E8" />
                </svg>
              </div>

              <div className="flex flex-col gap-1.5">
                <h3 className="font-h3 text-h3 text-midnight">
                  Your cart is empty
                </h3>
                <p className="font-body text-body-sm text-slate max-w-[260px]">
                  Browse UI kits, website templates, and source code packs to
                  add them here.
                </p>
              </div>

              <Link
                href={ROUTES.explore}
                onClick={closeCart}
                className={buttonVariants({ className: "h-12 px-7" })}
              >
                <span>Explore Products</span>
                <ArrowRight size={18} strokeWidth={1.75} aria-hidden="true" />
              </Link>
            </div>
          ) : (
            <div className="flex flex-col gap-3 md:gap-4">
              {items.map((item) => (
                <CartItemRow
                  key={item.productId}
                  item={item}
                  onRemove={removeItem}
                  onNavigate={closeCart}
                />
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        {items.length > 0 ? (
          <footer className="border-t border-fog bg-snow px-4 pt-3.5 pb-4 md:px-6 md:py-5 flex flex-col gap-3 md:gap-4 shrink-0">
            <div className="flex flex-col gap-1.5 md:gap-2">
              <div className="flex items-center justify-between text-body-sm">
                <span className="text-slate">Subtotal</span>
                <span className="font-price font-semibold text-midnight tabular-nums">
                  {formatPaisa(subtotal)}
                </span>
              </div>

              {discountAmount > 0 ? (
                <div className="flex items-center justify-between text-body-sm">
                  <span className="text-slate">Product discount</span>
                  <span className="font-price font-semibold text-midnight tabular-nums">
                    -{formatPaisa(discountAmount)}
                  </span>
                </div>
              ) : null}

              <div className="flex items-baseline justify-between pt-2 border-t border-fog">
                <span className="font-h4 text-h4 text-midnight">
                  Final amount
                </span>
                <span className="font-h2 text-h2 text-midnight tabular-nums">
                  {formatPaisa(finalAmount)}
                </span>
              </div>
            </div>

            <div className="flex flex-col gap-1.5 md:gap-2.5">
              {isPurchaseRestricted ? (
                <Button type="button" disabled className="w-full h-12">
                  <span>Checkout</span>
                  <ArrowRight size={18} strokeWidth={1.75} aria-hidden="true" />
                </Button>
              ) : (
                <Link
                  href={ROUTES.checkout}
                  onClick={closeCart}
                  className={buttonVariants({ className: "w-full h-12" })}
                >
                  <span>Checkout</span>
                  <ArrowRight size={18} strokeWidth={1.75} aria-hidden="true" />
                </Link>
              )}

              <Link
                href={ROUTES.explore}
                onClick={closeCart}
                className="w-full h-11 md:h-9 inline-flex items-center justify-center font-label text-label-md text-iris hover:underline rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-iris"
              >
                Continue browsing
              </Link>
            </div>
          </footer>
        ) : (
          <div className="px-6 py-4 border-t border-fog text-center">
            <span className="font-caption text-caption text-slate">
              Instant digital downloads after checkout
            </span>
          </div>
        )}
      </aside>
    </>
  );
}