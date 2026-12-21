import { Suspense } from "react";
import Link from "next/link";
import { ArrowRight, Package, PlusCircle, User } from "lucide-react";
import { Card } from "@/components/ui/card";
import { ROUTES } from "@/constants/domain";
import { requireRole } from "@/lib/auth/session";

async function SellerOverviewLoader() {
  const session = await requireRole("SELLER");

  const quickLinks = [
    {
      title: "My Products",
      description:
        "Track approval statuses, read admin feedback, archive, or remove your digital products.",
      href: ROUTES.sellerProducts,
      icon: Package,
      badgeClass: "bg-mint text-midnight",
    },
    {
      title: "Add Product",
      description:
        "Upload a new digital asset with cover media, private deliverable file, and BDT pricing.",
      href: ROUTES.sellerAddProduct,
      icon: PlusCircle,
      badgeClass: "bg-sky text-midnight",
    },
    {
      title: "Profile Settings",
      description:
        "Update your creator display name, photo, phone number, and public bio.",
      href: ROUTES.profile,
      icon: User,
      badgeClass: "bg-lilac text-midnight",
    },
  ] as const;

  return (
    <div className="flex flex-col gap-6">
      <Card className="p-6 sm:p-8 gap-2">
        <span className="inline-flex items-center self-start px-3 py-1 rounded-full bg-mint text-midnight text-xs font-semibold">
          Seller Workspace
        </span>
        <h2 className="font-heading text-h2 text-midnight">
          Welcome back, {session.user.name || "Creator"}
        </h2>
        <p className="text-sm text-slate max-w-2xl">
          Publish digital assets, monitor moderation updates, and manage your
          catalog from one place. Live sales and earnings analytics will appear
          here once checkout is connected.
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

export default function SellerDashboardPage() {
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
      <SellerOverviewLoader />
    </Suspense>
  );
}