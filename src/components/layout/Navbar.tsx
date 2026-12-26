"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
} from "motion/react";
import {
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  ShieldCheck,
  ShoppingBag,
  Store,
  User,
} from "lucide-react";
import { useCart } from "@/components/cart/CartProvider";
import { MobileNavDrawer } from "@/components/layout/MobileNavDrawer";
import { useToast } from "@/components/shared/ToastProvider";
import { ROUTES } from "@/constants/domain";
import { useEscapeKey } from "@/hooks/useEscapeKey";
import { authClient } from "@/lib/auth/auth-client";
import { DURATION, EASE_PIXEL, SPRING_SNAPPY } from "@/lib/motion";

interface SessionUser {
  name?: string | null;
  email?: string | null;
  image?: string | null;
  role?: string | null;
}

const NAV_LINKS = [
  { label: "Home", href: ROUTES.home },
  { label: "Explore Products", href: ROUTES.explore },
  { label: "Become a Seller", href: ROUTES.becomeSeller },
] as const;

function getDashboardRoute(role?: string | null): string {
  if (role === "ADMIN") return ROUTES.adminDashboard;
  if (role === "SELLER") return ROUTES.sellerDashboard;
  return ROUTES.buyerDashboard;
}

export function Navbar() {
  const pathname = usePathname();
  const { showToast } = useToast();
  const { items: cartItems, openCart } = useCart();
  const { data: session, isPending } = authClient.useSession();
  const prefersReducedMotion = useReducedMotion();
  const { scrollY } = useScroll();

  const [isScrolled, setIsScrolled] = useState(false);
  const [isHidden, setIsHidden] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [failedAvatarUrl, setFailedAvatarUrl] = useState<string | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const user = session?.user as SessionUser | undefined;
  const dashboardHref = getDashboardRoute(user?.role);
  const showAvatarImg = Boolean(user?.image) && failedAvatarUrl !== user?.image;
  const cartCount = cartItems.length;

  useEscapeKey(menuOpen, () => setMenuOpen(false));

  useMotionValueEvent(scrollY, "change", (latest) => {
    setIsScrolled(latest > 24);

    if (prefersReducedMotion || menuOpen || mobileOpen) {
      setIsHidden(false);
      return;
    }

    const previous = scrollY.getPrevious() ?? 0;
    if (latest > 120 && latest > previous) {
      setIsHidden(true);
    } else if (latest < previous || latest <= 24) {
      setIsHidden(false);
    }
  });

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  async function handleLogout() {
    setMenuOpen(false);
    await authClient.signOut();
    showToast({
      title: "Logged out",
      description: "See you soon.",
      tone: "info",
    });
    window.location.replace(ROUTES.home);
  }

  return (
    <>
      <motion.header
        initial={false}
        animate={
          prefersReducedMotion ? { y: 0 } : { y: isHidden ? -96 : 0 }
        }
        transition={{ duration: DURATION.standard, ease: EASE_PIXEL }}
        className="sticky top-0 z-40 pt-3 sm:pt-4 px-3 sm:px-6 pointer-events-none"
      >
        <nav
          aria-label="Main navigation"
          className={`pointer-events-auto max-w-[1120px] mx-auto bg-snow border border-fog rounded-full px-3.5 sm:px-5 flex items-center justify-between gap-2 transition-all duration-micro ${
            isScrolled
              ? "h-14 shadow-[0_12px_32px_-12px_rgba(11,18,32,0.14)]"
              : "h-16 shadow-[0_1px_2px_rgba(11,18,32,0.06)]"
          }`}
        >
          {/* Left: Logo */}
          <Link
            href={ROUTES.home}
            className="inline-flex items-center gap-2.5 rounded-full pr-2 shrink-0 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-iris"
          >
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
            >
              <rect x="0" y="0" width="8" height="8" fill="#0B1220" />
              <rect x="8" y="0" width="8" height="8" fill="#0B1220" />
              <path
                d="M16 0H20C22.2091 0 24 1.79086 24 4V8H16V0Z"
                fill="#C8F23D"
              />
              <rect x="0" y="8" width="8" height="8" fill="#0B1220" />
              <path
                d="M16 8H24V12C24 14.2091 22.2091 16 20 16H16V8Z"
                fill="#0B1220"
              />
              <rect x="0" y="16" width="8" height="8" fill="#0B1220" />
            </svg>
            <span className="font-h4 text-h4 text-midnight tracking-tight">
              PixelMart
            </span>
          </Link>

          {/* Center: Desktop links (1024px+ so 768px tablet uses clean drawer) */}
          <div className="hidden lg:flex items-center gap-1.5">
            {NAV_LINKS.map((item) => {
              const isActive = pathname === item.href;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  className={`relative inline-flex items-center h-9 px-4 rounded-full font-label text-label-md whitespace-nowrap shrink-0 transition-colors duration-micro ${
                    isActive
                      ? "text-on-volt"
                      : "text-midnight hover:bg-fog"
                  }`}
                >
                  {isActive ? (
                    <motion.span
                      layoutId="navbar-active-pill"
                      transition={SPRING_SNAPPY}
                      aria-hidden="true"
                      className="absolute inset-0 rounded-full bg-volt"
                    />
                  ) : null}
                  <span className="relative z-10">{item.label}</span>
                </Link>
              );
            })}
          </div>

          {/* Right: Auth / Role / Cart / Mobile & Tablet Menu */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <button
              type="button"
              data-cart-badge="true"
              aria-label={`Shopping cart (${cartCount} items)`}
              onClick={openCart}
              className="relative inline-flex items-center justify-center w-10 h-10 rounded-full bg-chalk border border-fog text-midnight hover:bg-fog transition-colors duration-micro cursor-pointer"
            >
              <ShoppingBag size={18} strokeWidth={1.75} aria-hidden="true" />
              <motion.span
                key={cartCount}
                initial={
                  prefersReducedMotion || cartCount === 0
                    ? false
                    : { scale: 1.38 }
                }
                animate={{ scale: 1 }}
                transition={SPRING_SNAPPY}
                className={`absolute -top-1 -right-1 inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full border border-snow font-label text-label-sm tabular-nums ${
                  cartCount > 0 ? "bg-volt text-on-volt" : "bg-fog text-midnight"
                }`}
              >
                {cartCount}
              </motion.span>
            </button>

            {isPending ? (
              <span
                className="hidden lg:inline-block h-9 w-24 rounded-full bg-chalk animate-pulse"
                aria-hidden="true"
              />
            ) : user ? (
              <>
                {user.role === "SELLER" ? (
                  <span className="hidden lg:inline-flex items-center gap-1.5 h-7 px-3 rounded-full bg-volt text-on-volt font-label text-label-sm shrink-0 whitespace-nowrap">
                    <Store size={14} strokeWidth={1.75} aria-hidden="true" />
                    Seller
                  </span>
                ) : null}

                {user.role === "ADMIN" ? (
                  <span className="hidden lg:inline-flex items-center gap-1.5 h-7 px-3 rounded-full bg-midnight text-snow font-label text-label-sm shrink-0 whitespace-nowrap">
                    <ShieldCheck
                      size={14}
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                    Admin
                  </span>
                ) : null}

                {/* Desktop Avatar + Dropdown */}
                <div ref={dropdownRef} className="relative hidden lg:block">
                  <button
                    type="button"
                    aria-expanded={menuOpen}
                    aria-label="Open account menu"
                    onClick={() => setMenuOpen((prev) => !prev)}
                    className="inline-flex items-center gap-2 h-10 pl-1.5 pr-3 rounded-full bg-chalk border border-fog hover:bg-fog transition-colors duration-micro cursor-pointer"
                  >
                    {showAvatarImg ? (
                      <Image
                        src={user.image ?? ""}
                        alt={user.name || "User avatar"}
                        width={28}
                        height={28}
                        onError={() => setFailedAvatarUrl(user.image ?? null)}
                        className="w-7 h-7 rounded-full object-cover ring-2 ring-volt"
                      />
                    ) : (
                      <span className="w-7 h-7 rounded-full bg-lilac text-iris inline-flex items-center justify-center ring-2 ring-volt">
                        <User size={15} strokeWidth={1.75} aria-hidden="true" />
                      </span>
                    )}
                    <ChevronDown
                      size={16}
                      strokeWidth={1.75}
                      className="text-midnight"
                      aria-hidden="true"
                    />
                  </button>

                  {menuOpen ? (
                    <div
                      role="menu"
                      className="absolute right-0 top-13 w-64 max-w-[calc(100vw-2rem)] bg-snow border border-fog rounded-card p-2 shadow-[0_12px_32px_-12px_rgba(11,18,32,0.14)] z-30"
                    >
                      <div className="px-3.5 py-2.5 border-b border-fog mb-1.5">
                        <p className="font-label text-label-md text-midnight truncate">
                          {user.name || "PixelMart User"}
                        </p>
                        <p className="font-caption text-caption text-slate truncate">
                          {user.email || ""}
                        </p>
                      </div>

                      <Link
                        href={dashboardHref}
                        role="menuitem"
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-2.5 px-3.5 py-2 rounded-input text-body-sm text-midnight hover:bg-chalk transition-colors duration-micro"
                      >
                        <LayoutDashboard
                          size={17}
                          strokeWidth={1.75}
                          className="text-slate"
                          aria-hidden="true"
                        />
                        <span>Dashboard</span>
                      </Link>

                      <Link
                        href={ROUTES.profile}
                        role="menuitem"
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-2.5 px-3.5 py-2 rounded-input text-body-sm text-midnight hover:bg-chalk transition-colors duration-micro"
                      >
                        <User
                          size={17}
                          strokeWidth={1.75}
                          className="text-slate"
                          aria-hidden="true"
                        />
                        <span>Profile</span>
                      </Link>

                      <div className="my-1.5 border-t border-fog" />

                      <button
                        type="button"
                        role="menuitem"
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2.5 px-3.5 py-2 rounded-input text-body-sm text-midnight hover:bg-error-tint transition-colors duration-micro cursor-pointer"
                      >
                        <LogOut
                          size={17}
                          strokeWidth={1.75}
                          className="text-error"
                          aria-hidden="true"
                        />
                        <span>Logout</span>
                      </button>
                    </div>
                  ) : null}
                </div>
              </>
            ) : (
              <div className="hidden lg:flex items-center gap-2">
                <Link
                  href={ROUTES.login}
                  className="inline-flex items-center justify-center h-9 px-4 rounded-full text-midnight hover:bg-fog font-label text-label-md whitespace-nowrap transition-colors duration-micro"
                >
                  Login
                </Link>
                <Link
                  href={ROUTES.register}
                  className="inline-flex items-center justify-center h-9 px-5 rounded-full bg-volt text-on-volt font-label text-label-md whitespace-nowrap hover:-translate-y-0.5 transition-transform duration-micro"
                >
                  Register
                </Link>
              </div>
            )}

            {/* Mobile & Tablet Menu Button */}
            <button
              type="button"
              aria-label="Open menu"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-full bg-chalk border border-fog text-midnight hover:bg-fog transition-colors duration-micro cursor-pointer"
            >
              <Menu size={20} strokeWidth={1.75} aria-hidden="true" />
            </button>
          </div>
        </nav>
      </motion.header>

      <MobileNavDrawer
        open={mobileOpen}
        pathname={pathname}
        user={user ?? null}
        dashboardHref={dashboardHref}
        onClose={() => setMobileOpen(false)}
        onLogout={handleLogout}
      />
    </>
  );
}