"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowRight,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Landmark,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  PlusCircle,
  Receipt,
  ShieldCheck,
  ShoppingBag,
  ShoppingCart,
  Star,
  Store,
  User,
  Users,
  Wallet,
  X,
  type LucideIcon,
} from "lucide-react";
import {
  getDashboardNavGroups,
  getDashboardPageTitle,
  type DashboardNavIcon,
  type DashboardNavItem,
} from "@/components/dashboard/dashboardNav";
import { useToast } from "@/components/shared/ToastProvider";
import { ROUTES, type UserRole } from "@/constants/domain";
import { authClient } from "@/lib/auth/auth-client";
import Image from "next/image";

export interface DashboardUser {
  id: string;
  name: string;
  email: string;
  image?: string | null;
  role: UserRole;
}

interface DashboardShellProps {
  user: DashboardUser;
  children: React.ReactNode;
}

const NAV_ICON_MAP: Record<DashboardNavIcon, LucideIcon> = {
  dashboard: LayoutDashboard,
  purchases: Receipt,
  reviews: Star,
  profile: User,
  products: Package,
  addProduct: PlusCircle,
  sales: ShoppingCart,
  earnings: Wallet,
  users: Users,
  sellerApps: ShieldCheck,
  orders: Receipt,
  payments: Landmark,
};

function getActiveNavHref(
  pathname: string,
  items: DashboardNavItem[]
): string | null {
  const matches = items.filter((item) => {
    if (
      item.href === ROUTES.buyerDashboard ||
      item.href === ROUTES.sellerDashboard ||
      item.href === ROUTES.adminDashboard
    ) {
      return pathname === item.href;
    }
    return pathname === item.href || pathname.startsWith(`${item.href}/`);
  });

  if (matches.length === 0) return null;
  matches.sort((a, b) => b.href.length - a.href.length);
  return matches[0].href;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0] ?? ""}${parts[1][0] ?? ""}`.toUpperCase();
  }
  return (name.slice(0, 2) || "PM").toUpperCase();
}

export function DashboardShell({ user, children }: DashboardShellProps) {
  const pathname = usePathname();
  const { showToast } = useToast();

  const [isCollapsed, setIsCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [failedAvatarUrl, setFailedAvatarUrl] = useState<string | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const navGroups = getDashboardNavGroups(user.role);
  const pageTitle = getDashboardPageTitle(pathname, user.role);
  const activeNavHref = getActiveNavHref(pathname, [
    ...navGroups.workspace,
    ...navGroups.account,
  ]);
  const overviewHref = navGroups.workspace[0]?.href ?? ROUTES.buyerDashboard;
  const showAvatarImg = Boolean(user.image) && failedAvatarUrl !== user.image;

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
    setMobileOpen(false);
    await authClient.signOut();
    showToast({
      title: "Logged out",
      description: "See you soon.",
      tone: "info",
    });
    window.location.replace(ROUTES.login);
  }

  function renderNavItems(
    items: DashboardNavItem[],
    compact: boolean,
    onNavigate?: () => void
  ) {
    return items.map((item) => {
      const Icon = NAV_ICON_MAP[item.icon];
      const active = item.href === activeNavHref;

      return (
        <Link
          key={item.href}
          href={item.href}
          onClick={onNavigate}
          aria-current={active ? "page" : undefined}
          title={compact ? item.label : undefined}
          className={`min-h-[44px] rounded-full text-[14px] font-semibold flex items-center transition-colors duration-micro ${
            compact ? "justify-center px-0" : "px-3.5 gap-3"
          } ${
            active
              ? "bg-volt text-midnight"
              : "text-fog hover:bg-snow/10 hover:text-snow"
          }`}
        >
          <Icon
            size={20}
            strokeWidth={1.75}
            className="shrink-0"
            aria-hidden="true"
          />
          {!compact ? <span className="truncate">{item.label}</span> : null}
        </Link>
      );
    });
  }

  function renderSidebarContent(compact: boolean, onNavigate?: () => void) {
    return (
      <>
        <div className="flex flex-col gap-5">
          {/* Logo & Collapse / Close Control */}
          <div
            className={`flex items-center px-1 ${
              compact ? "flex-col gap-3" : "justify-between gap-2"
            }`}
          >
            <Link
              href={overviewHref}
              onClick={onNavigate}
              className="inline-flex items-center gap-2.5 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-volt"
            >
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
              >
                <rect x="0" y="0" width="8" height="8" fill="#FFFFFF" />
                <rect x="8" y="0" width="8" height="8" fill="#FFFFFF" />
                <path
                  d="M16 0H20C22.2091 0 24 1.79086 24 4V8H16V0Z"
                  fill="#C8F23D"
                />
                <rect x="0" y="8" width="8" height="8" fill="#FFFFFF" />
                <path
                  d="M16 8H24V12C24 14.2091 22.2091 16 20 16H16V8Z"
                  fill="#FFFFFF"
                />
                <rect x="0" y="16" width="8" height="8" fill="#FFFFFF" />
              </svg>
              {!compact ? (
                <span className="font-heading text-[18px] font-semibold text-snow tracking-tight">
                  PixelMart
                </span>
              ) : null}
            </Link>

            {onNavigate ? (
              <button
                type="button"
                aria-label="Close navigation menu"
                onClick={() => setMobileOpen(false)}
                className="w-10 h-10 rounded-full bg-snow/10 text-fog hover:bg-snow/20 inline-flex items-center justify-center"
              >
                <X size={20} strokeWidth={1.75} aria-hidden="true" />
              </button>
            ) : (
              <button
                type="button"
                aria-label={compact ? "Expand sidebar" : "Collapse sidebar"}
                onClick={() => setIsCollapsed((prev) => !prev)}
                className="w-9 h-9 rounded-full bg-snow/10 text-fog hover:bg-snow/20 hover:text-snow inline-flex items-center justify-center transition-colors duration-micro"
              >
                {compact ? (
                  <ChevronRight
                    size={18}
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                ) : (
                  <ChevronLeft
                    size={18}
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                )}
              </button>
            )}
          </div>

          {/* Role Chip */}
          {!compact ? (
            <div className="px-1">
              <span
                className={`inline-flex items-center gap-1.5 min-h-7 px-3 py-1 rounded-full text-xs font-semibold ${navGroups.roleBadgeClass}`}
              >
                {user.role === "ADMIN" ? (
                  <ShieldCheck
                    size={14}
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                ) : user.role === "SELLER" ? (
                  <Store size={14} strokeWidth={1.75} aria-hidden="true" />
                ) : (
                  <ShoppingBag
                    size={14}
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                )}
                <span>{navGroups.roleLabel}</span>
              </span>
            </div>
          ) : null}

          {/* Navigation Groups */}
          <nav aria-label="Dashboard menu" className="flex flex-col gap-5">
            <div className="flex flex-col gap-1">
              {!compact ? (
                <span className="px-3 pb-1 font-heading text-eyebrow uppercase text-fog/70">
                  Workspace
                </span>
              ) : null}
              {renderNavItems(navGroups.workspace, compact, onNavigate)}
            </div>

            <div className="flex flex-col gap-1">
              {!compact ? (
                <span className="px-3 pb-1 font-heading text-eyebrow uppercase text-fog/70">
                  Account
                </span>
              ) : null}
              {renderNavItems(navGroups.account, compact, onNavigate)}
            </div>
          </nav>

          {/* Buyer-only Promo Card */}
          {!compact && user.role === "BUYER" ? (
            <div className="bg-mint text-midnight rounded-card p-4 flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <span className="font-heading text-[16px] font-semibold text-midnight">
                  Become a Seller
                </span>
                <Store size={18} strokeWidth={1.75} aria-hidden="true" />
              </div>
              <p className="text-xs font-medium text-midnight/85 leading-relaxed">
                Keep 90% of every BDT sale on PixelMart.
              </p>
              <Link
                href={ROUTES.becomeSeller}
                onClick={onNavigate}
                className="w-full min-h-[38px] px-4 rounded-full bg-volt text-midnight text-xs font-semibold inline-flex items-center justify-center gap-1.5 hover:brightness-95"
              >
                <span>Apply now</span>
                <ArrowRight size={15} strokeWidth={1.75} aria-hidden="true" />
              </Link>
            </div>
          ) : null}
        </div>

        {/* Bottom User Card */}
        <div
          className={`bg-snow/10 border border-snow/15 flex items-center ${
            compact
              ? "w-11 h-11 rounded-full p-0 justify-center mx-auto shrink-0"
              : "rounded-card p-3 justify-between gap-2.5"
          }`}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            {showAvatarImg ? (
               
              <Image
                src={user.image ?? ""}
                alt={user.name}
                width={36}
                height={36}
                onError={() => setFailedAvatarUrl(user.image ?? null)}
                className="w-9 h-9 rounded-full object-cover border border-snow/20 shrink-0"
              />
            ) : (
              <span className="w-9 h-9 rounded-full bg-volt text-midnight text-xs font-bold inline-flex items-center justify-center shrink-0">
                {getInitials(user.name)}
              </span>
            )}
            {!compact ? (
              <div className="flex flex-col min-w-0">
                <span className="text-xs font-semibold text-snow truncate">
                  {user.name}
                </span>
                <span className="text-[11px] text-fog/80 truncate">
                  {user.email}
                </span>
              </div>
            ) : null}
          </div>

          {!compact ? (
            <button
              type="button"
              onClick={handleLogout}
              aria-label="Logout"
              title="Logout"
              className="w-8 h-8 rounded-full text-fog hover:bg-snow/10 hover:text-snow inline-flex items-center justify-center shrink-0 transition-colors duration-micro cursor-pointer"
            >
              <LogOut size={17} strokeWidth={1.75} aria-hidden="true" />
            </button>
          ) : null}
        </div>
      </>
    );
  }

  return (
    <div className="min-h-screen w-full flex bg-chalk text-midnight">
      {/* Desktop Midnight Sidebar */}
      <aside
        aria-label="Dashboard navigation"
        className={`hidden md:flex shrink-0 bg-midnight text-snow p-4 flex-col justify-between gap-6 sticky top-0 h-screen overflow-y-auto transition-all duration-200 ${
          isCollapsed ? "w-[80px]" : "w-[264px]"
        }`}
      >
        {renderSidebarContent(isCollapsed)}
      </aside>

      {/* Main Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Mobile 56px Top Header */}
        <header className="md:hidden h-14 px-4 bg-chalk border-b border-fog flex items-center justify-between gap-3 sticky top-0 z-20">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              aria-label="Open navigation menu"
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen(true)}
              className="w-10 h-10 rounded-full bg-snow border border-fog text-midnight inline-flex items-center justify-center shrink-0"
            >
              <Menu size={20} strokeWidth={1.75} aria-hidden="true" />
            </button>
            <div className="flex flex-col min-w-0">
              <span className="text-[11px] font-medium text-slate leading-none">
                {navGroups.roleLabel}
              </span>
              <h1 className="font-heading text-[16px] font-semibold text-midnight truncate">
                {pageTitle}
              </h1>
            </div>
          </div>

          <Link
            href={ROUTES.home}
            className="min-h-[38px] px-3 rounded-full bg-snow border border-fog text-xs font-semibold text-midnight inline-flex items-center gap-1.5 shrink-0"
          >
            <Store size={15} strokeWidth={1.75} aria-hidden="true" />
            <span>Store</span>
          </Link>
        </header>

        {/* Desktop 72px Top Bar */}
        <header className="hidden md:flex w-full h-[72px] px-8 bg-chalk border-b border-fog items-center justify-between gap-4 sticky top-0 z-20">
          <div className="flex flex-col">
            <nav
              aria-label="Breadcrumb"
              className="flex items-center gap-1.5 text-xs text-slate"
            >
              <span>{navGroups.roleLabel}</span>
              <span aria-hidden="true">/</span>
              <span className="text-midnight font-medium">{pageTitle}</span>
            </nav>
            <h1 className="font-heading text-h3 font-semibold text-midnight leading-tight">
              {pageTitle}
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href={ROUTES.home}
              className="h-10 px-4 rounded-full text-midnight hover:bg-snow border border-transparent hover:border-fog text-sm font-semibold inline-flex items-center gap-1.5 transition-all duration-micro"
            >
              <Store size={17} strokeWidth={1.75} aria-hidden="true" />
              <span>Back to store</span>
            </Link>

            {/* Profile Dropdown */}
            <div ref={dropdownRef} className="relative">
              <button
                type="button"
                aria-expanded={menuOpen}
                aria-label="Open account menu"
                onClick={() => setMenuOpen((prev) => !prev)}
                className="h-10 pl-1.5 pr-3 rounded-full bg-snow border border-fog inline-flex items-center gap-2 hover:bg-fog transition-colors duration-micro cursor-pointer"
              >
                {showAvatarImg ? (
                   
                  <Image
                    src={user.image ?? ""}
                    alt={user.name}
                    width={28}
                    height={28}
                    onError={() => setFailedAvatarUrl(user.image ?? null)}
                    className="w-7 h-7 rounded-full object-cover border border-fog"
                  />
                ) : (
                  <span className="w-7 h-7 rounded-full bg-lilac text-iris text-xs font-bold inline-flex items-center justify-center">
                    {getInitials(user.name)}
                  </span>
                )}
                <span className="text-sm font-semibold text-midnight max-w-[120px] truncate">
                  {user.name.split(" ")[0]}
                </span>
                <ChevronDown
                  size={16}
                  strokeWidth={1.75}
                  className="text-slate"
                  aria-hidden="true"
                />
              </button>

              {menuOpen ? (
                <div
                  role="menu"
                  className="absolute right-0 mt-2 w-56 bg-snow border border-fog rounded-card p-2 shadow-[0_12px_32px_-12px_rgba(11,18,32,0.16)] flex flex-col gap-1 z-30"
                >
                  <div className="px-3 py-2 border-b border-fog flex flex-col gap-1">
                    <span className="text-sm font-semibold text-midnight truncate">
                      {user.name}
                    </span>
                    <span
                      className={`inline-flex items-center self-start px-2.5 py-0.5 rounded-full text-xs font-semibold ${navGroups.roleBadgeClass}`}
                    >
                      {navGroups.roleLabel}
                    </span>
                  </div>

                  <Link
                    href={ROUTES.profile}
                    role="menuitem"
                    onClick={() => setMenuOpen(false)}
                    className="h-9 px-3 rounded-input text-sm font-medium text-midnight hover:bg-chalk flex items-center gap-2"
                  >
                    <User
                      size={17}
                      strokeWidth={1.75}
                      className="text-slate"
                      aria-hidden="true"
                    />
                    <span>Profile</span>
                  </Link>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={handleLogout}
                    className="h-9 px-3 rounded-input text-sm font-medium text-error hover:bg-error-tint flex items-center gap-2 cursor-pointer"
                  >
                    <LogOut size={17} strokeWidth={1.75} aria-hidden="true" />
                    <span>Logout</span>
                  </button>
                </div>
              ) : null}
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="w-full flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>

      {/* Mobile Midnight Slide Drawer */}
      {mobileOpen ? (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div
            onClick={() => setMobileOpen(false)}
            className="fixed inset-0 bg-midnight/50"
            aria-hidden="true"
          />
          <aside
            aria-label="Mobile dashboard drawer"
            className="relative w-[290px] max-w-[85vw] h-full bg-midnight text-snow p-4 flex flex-col justify-between gap-5 z-50 overflow-y-auto"
          >
            {renderSidebarContent(false, () => setMobileOpen(false))}
          </aside>
        </div>
      ) : null}
    </div>
  );
}