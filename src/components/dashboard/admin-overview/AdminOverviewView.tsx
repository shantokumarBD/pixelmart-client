import Link from "next/link";
import {
  ArrowRight,
  Clock,
  Layers,
  Package,
  Percent,
  Receipt,
  ShieldAlert,
  Users,
  Wallet,
} from "lucide-react";
import { SimpleBarChart } from "@/components/dashboard/SimpleBarChart";
import { Card } from "@/components/ui/card";
import { ROUTES } from "@/constants/domain";
import { formatPaisa } from "@/lib/format";
import type { AdminDashboardData } from "@/validations/analytics";

function shortMonthLabel(yyyyMm: string): string {
  const [year, month] = yyyyMm.split("-");
  const date = new Date(Number(year), Number(month) - 1, 1);
  return Number.isNaN(date.getTime())
    ? yyyyMm
    : date.toLocaleDateString("en-US", { month: "short" });
}

export function AdminOverviewView({ data }: { data: AdminDashboardData }) {
  const {
    stats,
    monthlyRevenueChart,
    monthlyUsersChart,
    categoryBreakdown,
  } = data;

  const revenueChartItems = monthlyRevenueChart.map((point) => ({
    label: shortMonthLabel(point.month),
    value: point.revenue,
    formattedValue: formatPaisa(point.revenue),
  }));

  const userChartItems = monthlyUsersChart.map((point) => ({
    label: shortMonthLabel(point.month),
    value: point.users,
    formattedValue: String(point.users),
  }));

  const maxCategoryCount = Math.max(
    ...categoryBreakdown.map((item) => item.count),
    1
  );

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h2 className="font-heading text-h2 text-midnight">
          Platform Overview
        </h2>
        <p className="text-sm text-slate">
          Live marketplace revenue (PAID orders only), moderation queues, and growth analytics.
        </p>
      </div>

      {/* Bento Metrics Grid (P28) */}
      <section
        aria-label="Admin summary metrics"
        className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch"
      >
        {/* Volt Revenue Hero Card */}
        <Card className="lg:col-span-4 bg-volt text-midnight p-6 justify-between gap-5">
          <div className="flex items-start justify-between gap-3">
            <div className="flex flex-col gap-0.5">
              <span className="text-sm font-semibold text-midnight">
                Verified GMV Revenue
              </span>
              <span className="text-xs text-midnight/75">
                {stats.paidOrders} paid order{stats.paidOrders === 1 ? "" : "s"}
              </span>
            </div>
            <span className="w-10 h-10 rounded-input bg-midnight text-volt inline-flex items-center justify-center shrink-0">
              <Wallet size={20} strokeWidth={1.75} aria-hidden="true" />
            </span>
          </div>

          <div className="flex flex-col gap-1">
            <span className="font-heading text-4xl font-extrabold text-midnight tabular-nums leading-none">
              {formatPaisa(stats.totalRevenue)}
            </span>
            <span className="text-xs text-midnight/80 tabular-nums">
              10% Fee: {formatPaisa(stats.platformCommission)} · Seller Payouts:{" "}
              {formatPaisa(stats.sellerPayouts)}
            </span>
          </div>

          <div className="pt-3 border-t border-midnight/15 flex items-center justify-between text-xs">
            <span className="text-midnight/80">Stripe verified only</span>
            <Link
              href={ROUTES.adminPayments}
              className="font-semibold text-midnight hover:underline inline-flex items-center gap-1"
            >
              <span>Payments</span>
              <ArrowRight size={14} strokeWidth={1.75} aria-hidden="true" />
            </Link>
          </div>
        </Card>

        {/* 6 StatTiles */}
        <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-3 gap-4">
          <Card className="p-4 sm:p-5 justify-between gap-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs sm:text-sm font-medium text-slate">
                Platform Fee (10%)
              </span>
              <span className="w-9 h-9 rounded-input bg-mint text-midnight inline-flex items-center justify-center shrink-0">
                <Percent size={17} strokeWidth={1.75} aria-hidden="true" />
              </span>
            </div>
            <span className="font-heading text-2xl font-bold text-midnight tabular-nums">
              {formatPaisa(stats.platformCommission)}
            </span>
          </Card>

          <Card className="p-4 sm:p-5 justify-between gap-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs sm:text-sm font-medium text-slate">
                Total Users
              </span>
              <span className="w-9 h-9 rounded-input bg-lilac text-midnight inline-flex items-center justify-center shrink-0">
                <Users size={17} strokeWidth={1.75} aria-hidden="true" />
              </span>
            </div>
            <div className="flex flex-col gap-0.5">
              <span className="font-heading text-2xl font-bold text-midnight tabular-nums">
                {stats.totalUsers}
              </span>
              <span className="text-[11px] text-slate tabular-nums">
                {stats.buyersCount} buyers · {stats.sellersCount} sellers
              </span>
            </div>
          </Card>

          <Card className="p-4 sm:p-5 justify-between gap-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs sm:text-sm font-medium text-slate">
                Total Products
              </span>
              <span className="w-9 h-9 rounded-input bg-sky text-midnight inline-flex items-center justify-center shrink-0">
                <Package size={17} strokeWidth={1.75} aria-hidden="true" />
              </span>
            </div>
            <div className="flex flex-col gap-0.5">
              <span className="font-heading text-2xl font-bold text-midnight tabular-nums">
                {stats.totalProducts}
              </span>
              <span className="text-[11px] text-slate tabular-nums">
                {stats.approvedProducts} approved
              </span>
            </div>
          </Card>

          <Link href={ROUTES.adminProducts}>
            <Card className="h-full p-4 sm:p-5 justify-between gap-2 hover:border-midnight/30 transition-colors">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs sm:text-sm font-medium text-slate">
                  Pending Products
                </span>
                <span className="w-9 h-9 rounded-input bg-butter text-midnight inline-flex items-center justify-center shrink-0">
                  <Clock size={17} strokeWidth={1.75} aria-hidden="true" />
                </span>
              </div>
              <span className="font-heading text-2xl font-bold text-midnight tabular-nums">
                {stats.pendingProducts}
              </span>
            </Card>
          </Link>

          <Link href={ROUTES.adminSellers}>
            <Card className="h-full p-4 sm:p-5 justify-between gap-2 hover:border-midnight/30 transition-colors">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs sm:text-sm font-medium text-slate">
                  Seller Apps Queue
                </span>
                <span className="w-9 h-9 rounded-input bg-butter text-midnight inline-flex items-center justify-center shrink-0">
                  <ShieldAlert size={17} strokeWidth={1.75} aria-hidden="true" />
                </span>
              </div>
              <span className="font-heading text-2xl font-bold text-midnight tabular-nums">
                {stats.pendingSellerApplications}
              </span>
            </Card>
          </Link>

          <Link href={ROUTES.adminOrders}>
            <Card className="h-full p-4 sm:p-5 justify-between gap-2 hover:border-midnight/30 transition-colors">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs sm:text-sm font-medium text-slate">
                  Total Orders
                </span>
                <span className="w-9 h-9 rounded-input bg-chalk border border-fog text-midnight inline-flex items-center justify-center shrink-0">
                  <Receipt size={17} strokeWidth={1.75} aria-hidden="true" />
                </span>
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="font-heading text-2xl font-bold text-midnight tabular-nums">
                  {stats.totalOrders}
                </span>
                <span className="text-[11px] text-slate tabular-nums">
                  {stats.blockedUsers} blocked users
                </span>
              </div>
            </Card>
          </Link>
        </div>
      </section>

      {/* Two Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <Card className="lg:col-span-6 p-5 sm:p-6 gap-4">
          <div className="flex flex-col gap-0.5">
            <h3 className="font-heading text-h3 text-midnight">
              Monthly Verified Revenue
            </h3>
            <span className="text-xs text-slate">
              Last 6 months (PAID orders only)
            </span>
          </div>
          <SimpleBarChart
            items={revenueChartItems}
            emptyMessage="No paid orders recorded in the last 6 months yet."
          />
        </Card>

        <Card className="lg:col-span-6 p-5 sm:p-6 gap-4">
          <div className="flex flex-col gap-0.5">
            <h3 className="font-heading text-h3 text-midnight">
              Monthly User Registrations
            </h3>
            <span className="text-xs text-slate">
              New accounts over the last 6 months
            </span>
          </div>
          <SimpleBarChart
            items={userChartItems}
            emptyMessage="No new user registrations in the last 6 months yet."
          />
        </Card>
      </div>

      {/* Category Breakdown */}
      <Card className="p-5 sm:p-6 gap-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex flex-col gap-0.5">
            <h3 className="font-heading text-h3 text-midnight">
              Approved Catalog by Category
            </h3>
            <span className="text-xs text-slate">
              Distribution of live digital products
            </span>
          </div>
          <Layers size={18} strokeWidth={1.75} className="text-slate" aria-hidden="true" />
        </div>

        {categoryBreakdown.length === 0 ? (
          <p className="text-xs text-slate">No approved products yet.</p>
        ) : (
          <div className="flex flex-col gap-3">
            {categoryBreakdown.map((item) => {
              const widthPct = Math.max(
                Math.round((item.count / maxCategoryCount) * 100),
                6
              );
              return (
                <div key={item.categoryName} className="flex items-center gap-3">
                  <span className="w-40 text-xs sm:text-sm font-medium text-midnight truncate shrink-0">
                    {item.categoryName}
                  </span>
                  <div className="flex-1 h-3 rounded-full bg-chalk border border-fog overflow-hidden">
                    <div
                      style={{ width: `${widthPct}%` }}
                      className="h-full rounded-full bg-midnight"
                    />
                  </div>
                  <span className="w-10 text-right text-xs font-semibold text-midnight tabular-nums shrink-0">
                    {item.count}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </Card>
    </div>
  );
}