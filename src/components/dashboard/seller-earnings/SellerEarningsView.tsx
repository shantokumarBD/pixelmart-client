import { Info, Percent, ShoppingBag, Wallet } from "lucide-react";
import { SimpleBarChart } from "@/components/dashboard/SimpleBarChart";
import { Card } from "@/components/ui/card";
import { formatPaisa } from "@/lib/format";
import type { SellerDashboardData } from "@/validations/analytics";

function formatMonthLabel(yyyyMm: string): string {
  const [year, month] = yyyyMm.split("-");
  const date = new Date(Number(year), Number(month) - 1, 1);
  return Number.isNaN(date.getTime())
    ? yyyyMm
    : date.toLocaleDateString("en-US", { month: "short", year: "numeric" });
}

export function SellerEarningsView({ data }: { data: SellerDashboardData }) {
  const { stats, monthlyChart } = data;

  const chartItems = monthlyChart.map((point) => ({
    label: formatMonthLabel(point.month).split(" ")[0] ?? point.month,
    value: point.netEarnings,
    formattedValue: formatPaisa(point.netEarnings),
  }));

  return (
    <div className="flex flex-col gap-6">
      {/* Info Banner */}
      <Card className="px-4 sm:px-5 py-3.5 flex-row flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <span className="w-9 h-9 rounded-input bg-sky border border-fog text-midnight inline-flex items-center justify-center shrink-0">
            <Info size={17} strokeWidth={1.75} aria-hidden="true" />
          </span>
          <p className="text-sm text-midnight">
            Earnings are calculated from verified paid orders. Automated payouts are not available yet.
          </p>
        </div>

        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-butter text-midnight text-xs font-medium shrink-0">
          <span className="w-1.5 h-1.5 rounded-full bg-warning" aria-hidden="true" />
          Manual settlement
        </span>
      </Card>

      {/* Three Large Tiles */}
      <section
        aria-label="Earnings summary"
        className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-5"
      >
        <Card className="p-5 sm:p-6 justify-between gap-4">
          <div className="flex items-start justify-between gap-3">
            <span className="text-sm font-medium text-slate">
              Total gross sales
            </span>
            <span className="w-10 h-10 rounded-input bg-lilac border border-fog text-midnight inline-flex items-center justify-center shrink-0">
              <ShoppingBag size={19} strokeWidth={1.75} aria-hidden="true" />
            </span>
          </div>
          <div className="flex flex-col gap-1">
            <span className="font-heading text-2xl xl:text-3xl font-extrabold text-midnight tabular-nums">
              {formatPaisa(stats.grossRevenue)}
            </span>
            <span className="text-xs text-slate tabular-nums">
              {stats.totalSales} verified paid order{stats.totalSales === 1 ? "" : "s"}
            </span>
          </div>
        </Card>

        <Card className="p-5 sm:p-6 justify-between gap-4">
          <div className="flex items-start justify-between gap-3">
            <span className="text-sm font-medium text-slate">
              Platform commission (10%)
            </span>
            <span className="w-10 h-10 rounded-input bg-sky border border-fog text-midnight inline-flex items-center justify-center shrink-0">
              <Percent size={19} strokeWidth={1.75} aria-hidden="true" />
            </span>
          </div>
          <div className="flex flex-col gap-1">
            <span className="font-heading text-2xl xl:text-3xl font-extrabold text-midnight tabular-nums">
              {formatPaisa(stats.platformFee)}
            </span>
            <span className="text-xs text-slate">10% PixelMart service fee</span>
          </div>
        </Card>

        <Card className="p-5 sm:p-6 justify-between gap-4 bg-volt text-midnight sm:col-span-2 md:col-span-1 lg:col-span-2 xl:col-span-1">
          <div className="flex items-start justify-between gap-3">
            <span className="text-sm font-semibold text-midnight">
              Net earnings (90%)
            </span>
            <span className="w-10 h-10 rounded-input bg-midnight text-volt inline-flex items-center justify-center shrink-0">
              <Wallet size={19} strokeWidth={1.75} aria-hidden="true" />
            </span>
          </div>
          <div className="flex flex-col gap-1">
            <span className="font-heading text-2xl xl:text-3xl font-extrabold text-midnight tabular-nums">
              {formatPaisa(stats.netEarnings)}
            </span>
            <span className="text-xs text-midnight/80">
              Your 90% creator balance
            </span>
          </div>
        </Card>
      </section>

      {/* Chart + Monthly Breakdown Table */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <Card className="lg:col-span-6 p-5 sm:p-6 gap-4">
          <div className="flex flex-col gap-0.5">
            <h3 className="font-heading text-h3 text-midnight">
              Monthly Earnings Trend
            </h3>
            <span className="text-xs text-slate">
              90% net creator share over the last 6 months
            </span>
          </div>
          <SimpleBarChart
            items={chartItems}
            emptyMessage="No earnings recorded in the last 6 months yet."
          />
        </Card>

        <Card className="lg:col-span-6 p-5 sm:p-6 gap-4">
          <div className="flex flex-col gap-0.5">
            <h3 className="font-heading text-h3 text-midnight">
              Monthly Breakdown
            </h3>
            <span className="text-xs text-slate">
              Gross revenue vs 90% net earnings
            </span>
          </div>

          <div className="border border-fog rounded-input overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-chalk border-b border-fog">
                  <th className="px-3 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-slate">
                    Month
                  </th>
                  <th className="px-3 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-slate text-right">
                    Sales
                  </th>
                  <th className="px-3 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-slate text-right">
                    Gross
                  </th>
                  <th className="px-3 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-slate text-right">
                    Net (90%)
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-fog text-sm">
                {monthlyChart.map((row) => (
                  <tr key={row.month}>
                    <td className="px-3 py-3 font-medium text-midnight whitespace-nowrap">
                      {formatMonthLabel(row.month)}
                    </td>
                    <td className="px-3 py-3 text-right text-slate tabular-nums">
                      {row.sales}
                    </td>
                    <td className="px-3 py-3 text-right text-slate tabular-nums">
                      {formatPaisa(row.grossRevenue)}
                    </td>
                    <td className="px-3 py-3 text-right font-bold text-midnight tabular-nums">
                      {formatPaisa(row.netEarnings)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </div>
  );
}