import { Suspense, type ReactNode } from "react";
import type { Metadata } from "next";
import {
  DashboardShell,
  type DashboardUser,
} from "@/components/dashboard/DashboardShell";
import { ROUTES, type UserRole } from "@/constants/domain";
import { requireAuth } from "@/lib/auth/session";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

function normalizeRole(role?: string | null): UserRole {
  if (role === "ADMIN" || role === "SELLER") return role;
  return "BUYER";
}

function DashboardShellFallback() {
  return (
    <div className="min-h-screen w-full flex bg-chalk">
      <div className="hidden md:block w-[264px] shrink-0 bg-midnight" />
      <div className="flex-1 min-w-0 flex flex-col">
        <div className="h-14 md:h-[72px] bg-chalk border-b border-fog" />
        <div className="p-4 sm:p-6 lg:p-8 flex flex-col gap-6">
          <div className="h-28 rounded-card bg-snow border border-fog animate-pulse" />
          <div className="h-72 rounded-card bg-snow border border-fog animate-pulse" />
        </div>
      </div>
    </div>
  );
}

async function DashboardLayoutLoader({ children }: { children: ReactNode }) {
  const session = await requireAuth(ROUTES.dashboard);

  const dashboardUser: DashboardUser = {
    id: session.user.id,
    name: session.user.name || "PixelMart User",
    email: session.user.email || "",
    image: session.user.image ?? null,
    role: normalizeRole(session.user.role),
  };

  return <DashboardShell user={dashboardUser}>{children}</DashboardShell>;
}

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<DashboardShellFallback />}>
      <DashboardLayoutLoader>{children}</DashboardLayoutLoader>
    </Suspense>
  );
}