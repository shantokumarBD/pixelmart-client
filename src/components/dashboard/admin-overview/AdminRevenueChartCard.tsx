"use client";

import { useState } from "react";
import { SimpleBarChart } from "@/components/dashboard/SimpleBarChart";
import { Card } from "@/components/ui/card";
import { formatPaisa } from "@/lib/format";
import type { AdminDashboardData } from "@/validations/analytics";

type AdminChartMetric = "revenue" | "orders";

function shortMonthLabel(yyyyMm: string): string {
  const [year, month] = yyyyMm.split("-");
  const date = new Date(Number(year), Number(month) - 1, 1);
  return Number.isNaN(date.getTime())
    ? yyyyMm
    : date.toLocaleDateString("en-US", { month: "short" });
}

interface AdminRevenueChartCardProps {
  monthlyRevenueChart: AdminDashboardData["monthlyRevenueChart"];
}

export function AdminRevenueChartCard({
  monthlyRevenueChart,
}: AdminRevenueChartCardProps) {
  const [metric, setMetric] = useState<AdminChartMetric>("revenue");

  const chartItems = monthlyRevenueChart.map((point) =>
    metric === "revenue"
      ? {
          label: shortMonthLabel(point.month),
          value: point.revenue,
          formattedValue: formatPaisa(point.revenue),
        }
      : {
          label: shortMonthLabel(point.month),
          value: point.orders,
          formattedValue: `${point.orders} ${point.orders === 1 ? "order" : "orders"}`,
        }
  );

  return (
    <Card className="lg:col-span-6 p-5 sm:p-6 gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-col gap-0.5">
          <h3 className="font-heading text-h3 text-midnight">
            {metric === "revenue"
              ? "Monthly Verified Revenue"
              : "Monthly Verified Sales"}
          </h3>
          <span className="text-xs text-slate">
            Last 6 months (PAID orders only)
          </span>
        </div>

        <div
          role="group"
          aria-label="Admin chart metric toggle"
          className="inline-flex items-center p-1 rounded-full bg-chalk border border-fog"
        >
          <button
            type="button"
            aria-pressed={metric === "revenue"}
            onClick={() => setMetric("revenue")}
            className={`h-7 px-3 rounded-full font-label text-label-sm transition-colors duration-micro cursor-pointer ${
              metric === "revenue"
                ? "bg-midnight text-snow"
                : "text-slate hover:text-midnight"
            }`}
          >
            Revenue
          </button>
          <button
            type="button"
            aria-pressed={metric === "orders"}
            onClick={() => setMetric("orders")}
            className={`h-7 px-3 rounded-full font-label text-label-sm transition-colors duration-micro cursor-pointer ${
              metric === "orders"
                ? "bg-midnight text-snow"
                : "text-slate hover:text-midnight"
            }`}
          >
            Sales
          </button>
        </div>
      </div>

      <SimpleBarChart
        items={chartItems}
        emptyMessage="No paid orders recorded in the last 6 months yet."
      />
    </Card>
  );
}