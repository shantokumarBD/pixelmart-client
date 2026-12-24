"use client";

import { useState } from "react";
import { ShoppingBag, Tag } from "lucide-react";
import type { PromoCouponItem } from "@/actions/coupons";
import { AdminCouponsManager } from "@/components/dashboard/admin-orders/AdminCouponsManager";
import { AdminOrdersView } from "@/components/dashboard/admin-orders/AdminOrdersView";
import { Button } from "@/components/ui/button";
import type { AdminOrder } from "@/validations/analytics";

interface AdminOrdersTabsProps {
  initialOrders: AdminOrder[];
  initialCoupons: PromoCouponItem[];
}

export function AdminOrdersTabs({
  initialOrders,
  initialCoupons,
}: AdminOrdersTabsProps) {
  const [tab, setTab] = useState<"orders" | "coupons">("orders");
  const [coupons, setCoupons] = useState<PromoCouponItem[]>(initialCoupons);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center gap-2">
        <Button
          type="button"
          variant={tab === "orders" ? "secondary" : "outline"}
          size="sm"
          onClick={() => setTab("orders")}
        >
          <ShoppingBag size={15} strokeWidth={1.75} aria-hidden="true" />
          <span>Orders Ledger</span>
          <span
            className={`px-2 py-0.5 rounded-full text-[11px] tabular-nums ${
              tab === "orders"
                ? "bg-volt text-midnight"
                : "bg-snow border border-fog text-midnight"
            }`}
          >
            {initialOrders.length}
          </span>
        </Button>

        <Button
          type="button"
          variant={tab === "coupons" ? "secondary" : "outline"}
          size="sm"
          onClick={() => setTab("coupons")}
        >
          <Tag size={15} strokeWidth={1.75} aria-hidden="true" />
          <span>Promo Coupons</span>
          <span
            className={`px-2 py-0.5 rounded-full text-[11px] tabular-nums ${
              tab === "coupons"
                ? "bg-volt text-midnight"
                : "bg-snow border border-fog text-midnight"
            }`}
          >
            {coupons.length}
          </span>
        </Button>
      </div>

      {tab === "orders" ? (
        <AdminOrdersView orders={initialOrders} />
      ) : (
        <AdminCouponsManager coupons={coupons} onCouponsChange={setCoupons} />
      )}
    </div>
  );
}