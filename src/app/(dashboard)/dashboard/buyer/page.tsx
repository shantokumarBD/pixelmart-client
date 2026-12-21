import { Suspense } from "react";
import Link from "next/link";
import { ArrowRight, ShoppingBag, Store, User } from "lucide-react";
import { Card } from "@/components/ui/card";
import { ROUTES } from "@/constants/domain";
import { requireRole } from "@/lib/auth/session";

async function BuyerOverviewLoader() {
  const session = await requireRole("BUYER");

  const quickLinks = [
    {
      title: "Explore Products",
      description:
        "Browse UI kits, website templates, source code packages, illustrations, and e-books.",
      href: "/explore-products",
      icon: ShoppingBag,
      badgeClass: "bg-sky text-midnight",
    },
    {
      title: "Become a Seller",
      description:
        "Apply for a creator store and keep 90% of every digital product sale in BDT.",
      href: ROUTES.becomeSeller,
      icon: Store,
      badgeClass: "bg-mint text-midnight",
    },
    {
      title: "Profile Settings",
      description:
        "Manage your name, avatar photo, contact number, and account bio.",
      href: ROUTES.profile,
      icon: User,
      badgeClass: "bg-lilac text-midnight",
    },
  ] as const;

  return (
    <div className="flex flex-col gap-6">
      <Card className="p-6 sm:p-8 gap-2">
        <span className="inline-flex items-center self-start px-3 py-1 rounded-full bg-sky text-midnight text-xs font-semibold">
          Buyer Workspace
        </span>
        <h2 className="font-heading text-h2 text-midnight">
          Welcome back, {session.user.name || "Buyer"}
        </h2>
        <p className="text-sm text-slate max-w-2xl">
          Discover verified digital assets or apply to become a creator. Your
          purchased files, order history, and reviews will appear here once
          checkout is connected.
        </p>
      </Card>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {quickLinks.map((item) => {
          const Icon = item.icon;
          return (
            <Link key={item.href} href={item.href} className="group">
              <Card className="h-full p-6 justify-between gap-4 hover:border-midnight/30 transition-colors duration-micro">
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
              </Card>
            </Link>
          );
        })}
      </section>
    </div>
  );
}

export default function BuyerDashboardPage() {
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
      <BuyerOverviewLoader />
    </Suspense>
  );
}