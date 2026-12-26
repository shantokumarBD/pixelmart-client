"use client";

import { useMemo, useState } from "react";
import { ArrowRight } from "lucide-react";
import {
  DataTable,
  type DataTableColumn,
  type DataTableFilterChip,
} from "@/components/dashboard/DataTable";
import { StatusBadge } from "@/components/dashboard/StatusBadge";
import { Button } from "@/components/ui/button";
import type { PaymentStatus } from "@/constants/domain";
import { formatDate, formatPaisa } from "@/lib/format";
import type { AdminOrder } from "@/validations/analytics";
import { AdminOrderDetailsModal } from "./AdminOrderDetailsModal";

type StatusFilter = "ALL" | PaymentStatus;

export function AdminOrdersView({ orders }: { orders: AdminOrder[] }) {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");
  const [selectedOrder, setSelectedOrder] = useState<AdminOrder | null>(null);

  const counts = useMemo(() => {
    const map: Record<StatusFilter, number> = {
      ALL: orders.length,
      PAID: 0,
      PENDING: 0,
      FAILED: 0,
      CANCELLED: 0,
    };
    for (const order of orders) {
      map[order.paymentStatus] += 1;
    }
    return map;
  }, [orders]);

  const filterChips: DataTableFilterChip[] = useMemo(
    () => [
      { value: "ALL", label: "All", count: counts.ALL },
      { value: "PAID", label: "Paid", count: counts.PAID },
      { value: "PENDING", label: "Pending", count: counts.PENDING },
      { value: "FAILED", label: "Failed", count: counts.FAILED },
      { value: "CANCELLED", label: "Cancelled", count: counts.CANCELLED },
    ],
    [counts]
  );

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return orders.filter((order) => {
      if (statusFilter !== "ALL" && order.paymentStatus !== statusFilter) {
        return false;
      }
      if (!q) return true;
      return (
        order.orderCode.toLowerCase().includes(q) ||
        order.buyerEmail.toLowerCase().includes(q)
      );
    });
  }, [orders, statusFilter, searchQuery]);

  const columns: DataTableColumn<AdminOrder>[] = [
    {
      key: "orderCode",
      header: "Order ID",
      cell: (row) => (
        <span className="text-sm font-semibold text-midnight tabular-nums whitespace-nowrap">
          #{row.orderCode}
        </span>
      ),
    },
    {
      key: "buyer",
      header: "Buyer",
      cell: (row) => (
        <span className="text-sm text-slate truncate block max-w-[200px]">
          {row.buyerEmail}
        </span>
      ),
    },
    {
      key: "items",
      header: "Items",
      cell: (row) => (
        <span className="text-sm text-midnight tabular-nums">
          {row.items.length} item{row.items.length === 1 ? "" : "s"}
        </span>
      ),
    },
    {
      key: "amount",
      header: "Amount",
      align: "right",
      cell: (row) => (
        <span className="text-sm font-bold text-midnight tabular-nums whitespace-nowrap">
          {formatPaisa(row.finalAmount)}
        </span>
      ),
    },
    {
      key: "status",
      header: "Payment",
      cell: (row) => <StatusBadge status={row.paymentStatus} />,
    },
    {
      key: "date",
      header: "Date",
      cell: (row) => (
        <span className="text-xs text-slate tabular-nums whitespace-nowrap">
          {formatDate(row.paidAt ?? row.createdAt)}
        </span>
      ),
    },
    {
      key: "action",
      header: "Action",
      align: "right",
      cell: (row) => (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => setSelectedOrder(row)}
        >
          <span>Inspect</span>
          <ArrowRight size={14} strokeWidth={1.75} aria-hidden="true" />
        </Button>
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-0.5">
        <h2 className="font-heading text-h2 text-midnight">Order Management</h2>
        <p className="text-sm text-slate">
          Monitor all platform orders, payment statuses, and 10% / 90% revenue splits.
        </p>
      </div>

      <DataTable
        rows={filteredOrders}
        columns={columns}
        getRowId={(row) => row._id}
        searchValue={searchQuery}
        onSearchChange={setSearchQuery}
        searchPlaceholder="Search by order ID or buyer email..."
        filterChips={filterChips}
        activeFilter={statusFilter}
        onFilterChange={(val) => setStatusFilter(val as StatusFilter)}
        emptyTitle="No orders found"
        emptyDescription="No orders match your current filters."
        renderMobileCard={(row) => (
          <article className="bg-chalk/40 border border-fog rounded-thumb p-4 flex flex-col gap-2.5">
            <div className="flex items-start justify-between gap-2">
              <div className="flex flex-col gap-0.5 min-w-0">
                <span className="text-sm font-semibold text-midnight tabular-nums">
                  #{row.orderCode}
                </span>
                <span className="text-xs text-slate truncate">
                  {row.buyerEmail}
                </span>
              </div>
              <StatusBadge status={row.paymentStatus} />
            </div>
            <div className="flex items-center justify-between pt-2 border-t border-fog">
              <span className="text-sm font-bold text-midnight tabular-nums">
                {formatPaisa(row.finalAmount)}
              </span>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setSelectedOrder(row)}
              >
                Inspect
              </Button>
            </div>
          </article>
        )}
      />

      {selectedOrder ? (
        <AdminOrderDetailsModal
          order={selectedOrder}
          onClose={() => setSelectedOrder(null)}
        />
      ) : null}
    </div>
  );
}