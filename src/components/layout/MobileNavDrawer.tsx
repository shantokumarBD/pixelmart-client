"use client";

import Link from "next/link";
import {
  ArrowRight,
  LayoutDashboard,
  LogOut,
  User,
  X,
} from "lucide-react";
import { ROUTES } from "@/constants/domain";
import { useEscapeKey } from "@/hooks/useEscapeKey";

interface NavUser {
  name?: string | null;
  email?: string | null;
  role?: string | null;
}

interface MobileNavDrawerProps {
  open: boolean;
  pathname: string;
  user: NavUser | null;
  dashboardHref: string;
  onClose: () => void;
  onLogout: () => void;
}

const NAV_LINKS = [
  { label: "Home", href: ROUTES.home },
  { label: "Explore Products", href: ROUTES.explore },
  { label: "Become a Seller", href: ROUTES.becomeSeller },
] as const;

export function MobileNavDrawer({
  open,
  pathname,
  user,
  dashboardHref,
  onClose,
  onLogout,
}: MobileNavDrawerProps) {
  useEscapeKey(open, onClose);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Mobile navigation menu"
      className="fixed inset-0 z-[60] pointer-events-auto bg-midnight text-snow p-5 sm:p-8 pb-7 flex flex-col justify-between lg:hidden overflow-y-auto"
    >
      {/* Top logo & close button */}
      <div className="flex items-center justify-between w-full max-w-lg mx-auto">
        <Link
          href={ROUTES.home}
          onClick={onClose}
          className="inline-flex items-center gap-2.5"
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
          <span className="font-h4 text-h4 text-snow tracking-tight">
            PixelMart
          </span>
        </Link>

        <button
          type="button"
          aria-label="Close menu"
          onClick={onClose}
          className="inline-flex items-center justify-center w-11 h-11 rounded-full border border-slate text-snow hover:bg-slate/40 transition-colors duration-micro cursor-pointer"
        >
          <X size={20} strokeWidth={1.75} aria-hidden="true" />
        </button>
      </div>

      {/* Primary links */}
      <nav
        aria-label="Mobile links"
        className="flex flex-col gap-2 my-6 w-full max-w-lg mx-auto"
      >
        {NAV_LINKS.map((item) => {
          const isActive = pathname === item.href;

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onClose}
              aria-current={isActive ? "page" : undefined}
              className={`flex items-center justify-between h-12 px-5 rounded-full font-label text-label-lg transition-colors duration-micro ${
                isActive
                  ? "bg-volt text-on-volt"
                  : "text-snow hover:bg-slate/40"
              }`}
            >
              <span>{item.label}</span>
              <ArrowRight
                size={18}
                strokeWidth={1.75}
                className={isActive ? "text-on-volt" : "text-fog"}
                aria-hidden="true"
              />
            </Link>
          );
        })}
      </nav>

      {/* Bottom auth or user actions */}
      {user ? (
        <div className="flex flex-col gap-2 pt-4 border-t border-slate w-full max-w-lg mx-auto">
          <div className="px-2 pb-2">
            <p className="font-label text-label-md text-snow truncate">
              {user.name || "PixelMart User"}
            </p>
            <p className="font-caption text-caption text-fog truncate">
              {user.email || ""}
            </p>
          </div>

          <Link
            href={dashboardHref}
            onClick={onClose}
            className="flex items-center gap-2.5 h-11 px-4 rounded-full bg-snow/10 text-snow font-label text-label-md hover:bg-snow/15 transition-colors duration-micro"
          >
            <LayoutDashboard size={18} strokeWidth={1.75} aria-hidden="true" />
            <span>Dashboard</span>
          </Link>

          <Link
            href={ROUTES.profile}
            onClick={onClose}
            className="flex items-center gap-2.5 h-11 px-4 rounded-full bg-snow/10 text-snow font-label text-label-md hover:bg-snow/15 transition-colors duration-micro"
          >
            <User size={18} strokeWidth={1.75} aria-hidden="true" />
            <span>Profile</span>
          </Link>

          <button
            type="button"
            onClick={() => {
              onClose();
              onLogout();
            }}
            className="flex items-center gap-2.5 h-11 px-4 rounded-full border border-error/50 text-rose font-label text-label-md mt-1 hover:bg-error/10 transition-colors duration-micro cursor-pointer"
          >
            <LogOut size={18} strokeWidth={1.75} aria-hidden="true" />
            <span>Logout</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 pt-4 border-t border-slate w-full max-w-lg mx-auto">
          <Link
            href={ROUTES.login}
            onClick={onClose}
            className="inline-flex items-center justify-center h-11 rounded-full border border-slate text-snow font-label text-label-md hover:bg-slate/40"
          >
            Login
          </Link>
          <Link
            href={ROUTES.register}
            onClick={onClose}
            className="inline-flex items-center justify-center h-11 rounded-full bg-volt text-on-volt font-label text-label-md"
          >
            Register
          </Link>
        </div>
      )}
    </div>
  );
}