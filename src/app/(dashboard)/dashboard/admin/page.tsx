import { Suspense } from "react";
import Link from "next/link";
import { ArrowRight, Package, ShieldCheck, Users } from "lucide-react";
import { ROUTES } from "@/constants/domain";
import { requireRole } from "@/lib/auth/session";

async function AdminOverviewLoader() {
  const session = await requireRole("ADMIN");

  const quickLinks = [
    {
      title: "Seller Applications",
      description: "Review pending creator store requests and approve or reject applications.",
      href: ROUTES.adminSellers,
      icon: ShieldCheck,
      badgeClass: "bg-mint text-midnight",
    },
    {
      title: "Product Moderation",
      description: "Inspect newly submitted digital products before they go live.",
      href: ROUTES.adminProducts,
      icon: Package,
      badgeClass: "bg-sky text-midnight",
    },
    {
      title: "User Directory",
      description: "Manage buyer, seller, and admin roles and account statuses.",
      href: ROUTES.adminUsers,
      icon: Users,
      badgeClass: "bg-lilac text-midnight",
    },
  ] as const;

  return (
    <div className="flex flex-col gap-6">
      <section className="bg-snow border border-fog rounded-card p-6 sm:p-8 flex flex-col gap-2">
        <span className="inline-flex items-center self-start px-3 py-1 rounded-full bg-lilac text-midnight text-xs font-semibold">
          Admin Workspace
        </span>
        <h2 className="font-heading text-h2 text-midnight">
          Welcome back, {session.user.name || "Admin"}
        </h2>
        <p className="text-sm text-slate max-w-2xl">
          Manage creator applications, product approvals, and platform users from one place. Real-time metrics will appear here once analytics are connected.
        </p>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {quickLinks.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className="group bg-snow border border-fog rounded-card p-6 flex flex-col justify-between gap-4 hover:border-midnight/30 transition-colors duration-micro"
            >
              <div className="flex flex-col gap-3">
                <div
                  className={`w-11 h-11 rounded-input inline-flex items-center justify-center ${item.badgeClass}`}
                >
                  <Icon size={20} strokeWidth={1.75} aria-hidden="true" />
                </div>
                <h3 className="font-heading text-h4 text-midnight">
                  {item.title}
                </h3>
                <p className="text-sm text-slate leading-relaxed">
                  {item.description}
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-midnight group-hover:translate-x-0.5 transition-transform">
                <span>Open</span>
                <ArrowRight size={16} strokeWidth={1.75} aria-hidden="true" />
              </span>
            </Link>
          );
        })}
      </section>
    </div>
  );
}

export default function AdminDashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="flex flex-col gap-6">
          <div className="h-40 rounded-card bg-snow border border-fog animate-pulse" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="h-48 rounded-card bg-snow border border-fog animate-pulse" />
            <div className="h-48 rounded-card bg-snow border border-fog animate-pulse" />
            <div className="h-48 rounded-card bg-snow border border-fog animate-pulse" />
          </div>
        </div>
      }
    >
      <AdminOverviewLoader />
    </Suspense>
  );
}