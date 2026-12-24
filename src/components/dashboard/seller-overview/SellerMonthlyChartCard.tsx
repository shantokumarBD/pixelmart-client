"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SimpleBarChart } from "@/components/dashboard/SimpleBarChart";
import { Card } from "@/components/ui/card";
import { ROUTES } from "@/constants/domain";
import { formatPaisa } from "@/lib/format";
import type { SellerDashboardData } from "@/validations/analytics";

type ChartMetric = "earnings" | "sales";

function shortMonthLabel(yyyyMm: string): string {
  const [year, month] = yyyyMm.split("-");
  const date = new Date(Number(year), Number(month) - 1, 1);
  return Number.isNaN(date.getTime())
    ? yyyyMm
    : date.toLocaleDateString("en-US", { month: "short" });
}

interface SellerMonthlyChartCardProps {
  monthlyChart: SellerDashboardData["monthlyChart"];
}

export function SellerMonthlyChartCard({
  monthlyChart,
}: SellerMonthlyChartCardProps) {
  const [metric, setMetric] = useState<ChartMetric>("earnings");

  const chartItems = monthlyChart.map((point) =>
    metric === "earnings"
      ? {
          label: shortMonthLabel(point.month),
          value: point.netEarnings,
          formattedValue: formatPaisa(point.netEarnings),
        }
      : {
          label: shortMonthLabel(point.month),
          value: point.sales,
          formattedValue: `${point.sales} ${point.sales === 1 ? "sale" : "sales"}`,
        }
  );

  return (
    <Card className="lg:col-span-7 p-5 sm:p-6 gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-col gap-0.5">
          <h3 className="font-heading text-h3 text-midnight">
            {metric === "earnings" ? "Monthly Net Earnings" : "Monthly Sales"}
          </h3>
          <span className="text-xs text-slate">
            Last 6 months (verified PAID orders)
          </span>
        </div>

        <div className="flex items-center gap-3">
          <div
            role="group"
            aria-label="Chart metric toggle"
            className="inline-flex items-center p-1 rounded-full bg-chalk border border-fog"
          >
            <button
              type="button"
              aria-pressed={metric === "earnings"}
              onClick={() => setMetric("earnings")}
              className={`h-7 px-3 rounded-full font-label text-label-sm transition-colors duration-micro cursor-pointer ${
                metric === "earnings"
                  ? "bg-midnight text-snow"
                  : "text-slate hover:text-midnight"
              }`}
            >
              Earnings
            </button>
            <button
              type="button"
              aria-pressed={metric === "sales"}
              onClick={() => setMetric("sales")}
              className={`h-7 px-3 rounded-full font-label text-label-sm transition-colors duration-micro cursor-pointer ${
                metric === "sales"
                  ? "bg-midnight text-snow"
                  : "text-slate hover:text-midnight"
              }`}
            >
              Sales
            </button>
          </div>

          <Link
            href={ROUTES.sellerSales}
            className="text-sm font-semibold text-iris hover:underline inline-flex items-center gap-1"
          >
            <span>All sales</span>
            <ArrowRight size={14} strokeWidth={1.75} aria-hidden="true" />
          </Link>
        </div>
      </div>

      <SimpleBarChart
        items={chartItems}
        emptyMessage="No completed sales in the last 6 months yet."
      />
    </Card>
  );
}