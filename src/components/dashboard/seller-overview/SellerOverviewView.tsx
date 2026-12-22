import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Package,
  Plus,
  ShoppingBag,
  Star,
  Wallet,
  XCircle,
} from "lucide-react";
import { SimpleBarChart } from "@/components/dashboard/SimpleBarChart";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ROUTES } from "@/constants/domain";
import { formatDate, formatPaisa } from "@/lib/format";
import type { SellerDashboardData } from "@/validations/analytics";

function shortMonthLabel(yyyyMm: string): string {
  const [year, month] = yyyyMm.split("-");
  const date = new Date(Number(year), Number(month) - 1, 1);
  return Number.isNaN(date.getTime())
    ? yyyyMm
    : date.toLocaleDateString("en-US", { month: "short" });
}

export function SellerOverviewView({ data }: { data: SellerDashboardData }) {
  const { stats, monthlyChart, bestSellers, recentSales } = data;

  const chartItems = monthlyChart.map((point) => ({
    label: shortMonthLabel(point.month),
    value: point.netEarnings,
    formattedValue: formatPaisa(point.netEarnings),
  }));

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h2 className="font-heading text-h2 text-midnight">Creator Studio</h2>
          <p className="text-sm text-slate">
            Track catalog approvals, monthly sales volume, and 90% net BDT earnings.
          </p>
        </div>

        <Link
          href={ROUTES.sellerAddProduct}
          className={buttonVariants({ variant: "default", size: "default" })}
        >
          <Plus size={17} strokeWidth={2} aria-hidden="true" />
          <span>Add product</span>
        </Link>
      </div>

      {/* Bento Top Metrics (P21) */}
      <section
        aria-label="Seller summary metrics"
        className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch"
      >
        {/* Volt Hero Earnings Tile */}
        <div className="lg:col-span-4 bg-volt text-midnight rounded-card p-6 border border-fog/50 shadow-[0_8px_24px_-12px_rgba(11,18,32,0.08)] flex flex-col justify-between gap-6">
          <div className="flex items-start justify-between gap-3">
            <div className="flex flex-col gap-0.5">
              <span className="text-sm font-semibold text-midnight">
                Estimated earnings (৳)
              </span>
              <span className="text-xs text-midnight/75">
                90% net creator share
              </span>
            </div>
            <span className="w-10 h-10 rounded-input bg-midnight text-volt inline-flex items-center justify-center shrink-0">
              <Wallet size={20} strokeWidth={1.75} aria-hidden="true" />
            </span>
          </div>

          <div className="flex flex-col gap-1">
            <span className="font-heading text-4xl font-extrabold text-midnight tabular-nums leading-none">
              {formatPaisa(stats.netEarnings)}
            </span>
            <span className="text-xs text-midnight/80 tabular-nums">
              Gross: {formatPaisa(stats.grossRevenue)} · Fee (10%):{" "}
              {formatPaisa(stats.platformFee)}
            </span>
          </div>

          <div className="pt-3 border-t border-midnight/15 flex items-center justify-between gap-2 text-xs">
            <span className="text-midnight/80">Paid orders only</span>
            <Link
              href={ROUTES.sellerEarnings}
              className="font-semibold text-midnight hover:underline inline-flex items-center gap-1"
            >
              <span>Earnings</span>
              <ArrowRight size={14} strokeWidth={1.75} aria-hidden="true" />
            </Link>
          </div>
        </div>

        {/* 6 StatTiles */}
        <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-3 gap-4">
          <Card className="p-4 sm:p-5 justify-between gap-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs sm:text-sm font-medium text-slate">
                Total products
              </span>
              <span className="w-9 h-9 rounded-input bg-sky text-midnight inline-flex items-center justify-center shrink-0">
                <Package size={17} strokeWidth={1.75} aria-hidden="true" />
              </span>
            </div>
            <span className="font-heading text-h2 text-midnight tabular-nums">
              {stats.totalProducts}
            </span>
          </Card>

          <Card className="p-4 sm:p-5 justify-between gap-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs sm:text-sm font-medium text-slate">
                Approved
              </span>
              <span className="w-9 h-9 rounded-input bg-mint text-midnight inline-flex items-center justify-center shrink-0">
                <CheckCircle2 size={17} strokeWidth={1.75} aria-hidden="true" />
              </span>
            </div>
            <div className="flex items-baseline justify-between gap-2">
              <span className="font-heading text-h2 text-midnight tabular-nums">
                {stats.approvedProducts}
              </span>
              <span className="text-xs text-volt-deep font-medium">Live</span>
            </div>
          </Card>

          <Card className="p-4 sm:p-5 justify-between gap-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs sm:text-sm font-medium text-slate">
                Pending
              </span>
              <span className="w-9 h-9 rounded-input bg-butter text-midnight inline-flex items-center justify-center shrink-0">
                <Clock size={17} strokeWidth={1.75} aria-hidden="true" />
              </span>
            </div>
            <div className="flex items-baseline justify-between gap-2">
              <span className="font-heading text-h2 text-midnight tabular-nums">
                {stats.pendingProducts}
              </span>
              <span className="text-xs text-slate">In review</span>
            </div>
          </Card>

          <Card className="p-4 sm:p-5 justify-between gap-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs sm:text-sm font-medium text-slate">
                Rejected
              </span>
              <span className="w-9 h-9 rounded-input bg-rose text-midnight inline-flex items-center justify-center shrink-0">
                <XCircle size={17} strokeWidth={1.75} aria-hidden="true" />
              </span>
            </div>
            <span className="font-heading text-h2 text-midnight tabular-nums">
              {stats.rejectedProducts}
            </span>
          </Card>

          <Card className="p-4 sm:p-5 justify-between gap-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs sm:text-sm font-medium text-slate">
                Total sales
              </span>
              <span className="w-9 h-9 rounded-input bg-lilac text-midnight inline-flex items-center justify-center shrink-0">
                <ShoppingBag size={17} strokeWidth={1.75} aria-hidden="true" />
              </span>
            </div>
            <span className="font-heading text-h2 text-midnight tabular-nums">
              {stats.totalSales}
            </span>
          </Card>

          <Card className="p-4 sm:p-5 justify-between gap-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs sm:text-sm font-medium text-slate">
                Avg rating
              </span>
              <span className="w-9 h-9 rounded-input bg-butter text-midnight inline-flex items-center justify-center shrink-0">
                <Star
                  size={17}
                  strokeWidth={1.75}
                  className="text-amber fill-amber"
                  aria-hidden="true"
                />
              </span>
            </div>
            <div className="flex items-baseline justify-between gap-2">
              <span className="font-heading text-h2 text-midnight tabular-nums">
                {stats.averageRating > 0 ? stats.averageRating.toFixed(1) : "—"}
              </span>
              <span className="text-xs text-slate tabular-nums">
                {stats.reviewCount} reviews
              </span>
            </div>
          </Card>
        </div>
      </section>

      {/* Chart + Best Sellers */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <Card className="lg:col-span-7 p-5 sm:p-6 gap-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex flex-col gap-0.5">
              <h3 className="font-heading text-h3 text-midnight">
                Monthly Net Earnings
              </h3>
              <span className="text-xs text-slate">
                Last 6 months (verified PAID orders)
              </span>
            </div>
            <Link
              href={ROUTES.sellerSales}
              className="text-sm font-semibold text-iris hover:underline inline-flex items-center gap-1"
            >
              <span>All sales</span>
              <ArrowRight size={14} strokeWidth={1.75} aria-hidden="true" />
            </Link>
          </div>

          <SimpleBarChart
            items={chartItems}
            emptyMessage="No completed sales in the last 6 months yet."
          />
        </Card>

        <Card className="lg:col-span-5 p-5 sm:p-6 gap-4">
          <div className="flex flex-col gap-0.5">
            <h3 className="font-heading text-h3 text-midnight">Best Sellers</h3>
            <span className="text-xs text-slate">
              Top products by verified sales
            </span>
          </div>

          {bestSellers.length === 0 ? (
            <div className="py-10 px-4 rounded-input border border-fog bg-chalk/40 text-center text-xs text-slate">
              Your top-performing products will appear here once buyers purchase them.
            </div>
          ) : (
            <div className="flex flex-col divide-y divide-fog">
              {bestSellers.map((item) => (
                <div
                  key={item.productId}
                  className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Image
                      src={item.thumbnailUrl}
                      alt={item.title}
                      width={44}
                      height={44}
                      className="w-11 h-11 rounded-thumb object-cover border border-fog bg-chalk shrink-0"
                    />
                    <div className="flex flex-col min-w-0">
                      <span className="text-sm font-semibold text-midnight truncate">
                        {item.title}
                      </span>
                      <span className="text-xs text-slate tabular-nums">
                        {item.sales} sale{item.sales === 1 ? "" : "s"}
                      </span>
                    </div>
                  </div>
                  <span className="text-sm font-bold text-midnight tabular-nums shrink-0">
                    {formatPaisa(item.netEarnings)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      {/* Recent Sales */}
      {recentSales.length > 0 ? (
        <Card className="p-5 sm:p-6 gap-4">
          <div className="flex items-center justify-between gap-3">
            <h3 className="font-heading text-h3 text-midnight">Recent Sales</h3>
            <Link
              href={ROUTES.sellerSales}
              className="text-sm font-semibold text-iris hover:underline"
            >
              View ledger
            </Link>
          </div>

          <div className="divide-y divide-fog">
            {recentSales.map((sale) => (
              <div
                key={`${sale.orderId}:${sale.productId}`}
                className="py-3 first:pt-0 last:pb-0 flex flex-wrap items-center justify-between gap-3 text-sm"
              >
                <div className="flex flex-col gap-0.5 min-w-0">
                  <span className="font-semibold text-midnight truncate">
                    {sale.title}
                  </span>
                  <span className="text-xs text-slate tabular-nums">
                    #{sale.orderCode} ·{" "}
                    {sale.paidAt ? formatDate(sale.paidAt) : "Paid"}
                  </span>
                </div>
                <div className="flex items-center gap-4 tabular-nums shrink-0">
                  <span className="text-xs text-slate">
                    Fee: {formatPaisa(sale.commissionAmount)}
                  </span>
                  <span className="font-bold text-midnight">
                    +{formatPaisa(sale.sellerNetAmount)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </Card>
      ) : null}
    </div>
  );
}