"use client";

import { useMemo, useState } from "react";
import { Eye } from "lucide-react";
import {
  DataTable,
  type DataTableColumn,
  type DataTableFilterChip,
} from "@/components/dashboard/DataTable";
import { StatusBadge } from "@/components/dashboard/StatusBadge";
import { Button } from "@/components/ui/button";
import type { PaymentStatus } from "@/constants/domain";
import { formatDate, formatPaisa } from "@/lib/format";
import type { AdminPayment } from "@/validations/analytics";
import { PaymentDetailsModal } from "./PaymentDetailsModal";

type StatusFilter = "ALL" | PaymentStatus;

function getOrderCode(payment: AdminPayment): string {
  if (payment.orderId && typeof payment.orderId === "object") {
    return payment.orderId.orderCode;
  }
  return "—";
}

function getBuyerEmail(payment: AdminPayment): string {
  if (payment.orderId && typeof payment.orderId === "object") {
    return payment.orderId.buyerEmail;
  }
  return payment.buyerId;
}

export function AdminPaymentsView({ payments }: { payments: AdminPayment[] }) {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");
  const [selectedPayment, setSelectedPayment] = useState<AdminPayment | null>(
    null
  );

  const counts = useMemo(() => {
    const map: Record<StatusFilter, number> = {
      ALL: payments.length,
      PAID: 0,
      PENDING: 0,
      FAILED: 0,
      CANCELLED: 0,
    };
    for (const payment of payments) {
      map[payment.status] += 1;
    }
    return map;
  }, [payments]);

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

  const filteredPayments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return payments.filter((payment) => {
      if (statusFilter !== "ALL" && payment.status !== statusFilter) {
        return false;
      }
      if (!q) return true;
      return (
        payment.stripeSessionId.toLowerCase().includes(q) ||
        getOrderCode(payment).toLowerCase().includes(q) ||
        getBuyerEmail(payment).toLowerCase().includes(q)
      );
    });
  }, [payments, statusFilter, searchQuery]);

  const columns: DataTableColumn<AdminPayment>[] = [
    {
      key: "orderCode",
      header: "Order",
      cell: (row) => (
        <span className="text-sm font-semibold text-midnight tabular-nums whitespace-nowrap">
          #{getOrderCode(row)}
        </span>
      ),
    },
    {
      key: "session",
      header: "Stripe Session",
      cell: (row) => (
        <span className="font-mono text-xs text-slate truncate block max-w-[180px]">
          {row.stripeSessionId}
        </span>
      ),
    },
    {
      key: "buyer",
      header: "Buyer",
      cell: (row) => (
        <span className="text-sm text-midnight truncate block max-w-[180px]">
          {getBuyerEmail(row)}
        </span>
      ),
    },
    {
      key: "amount",
      header: "Amount",
      align: "right",
      cell: (row) => (
        <span className="text-sm font-bold text-midnight tabular-nums whitespace-nowrap">
          {formatPaisa(row.amount)}
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      cell: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: "date",
      header: "Date",
      cell: (row) => (
        <span className="text-xs text-slate tabular-nums whitespace-nowrap">
          {formatDate(row.validatedAt ?? row.createdAt)}
        </span>
      ),
    },
    {
      key: "action",
      header: "Details",
      align: "right",
      cell: (row) => (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => setSelectedPayment(row)}
        >
          <Eye size={14} strokeWidth={1.75} aria-hidden="true" />
          <span>Inspect</span>
        </Button>
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-0.5">
        <h2 className="font-heading text-h2 text-midnight">
          Payment Management
        </h2>
        <p className="text-sm text-slate">
          Audit Stripe checkout sessions, validation timestamps, and sanitized gateway metadata.
        </p>
      </div>

      <DataTable
        rows={filteredPayments}
        columns={columns}
        getRowId={(row) => row._id}
        searchValue={searchQuery}
        onSearchChange={setSearchQuery}
        searchPlaceholder="Search session ID, order ID, or buyer..."
        filterChips={filterChips}
        activeFilter={statusFilter}
        onFilterChange={(val) => setStatusFilter(val as StatusFilter)}
        emptyTitle="No payments found"
        emptyDescription="No payment records match your current filters."
        renderMobileCard={(row) => (
          <article className="bg-chalk/40 border border-fog rounded-thumb p-4 flex flex-col gap-2.5">
            <div className="flex items-start justify-between gap-2">
              <div className="flex flex-col gap-0.5 min-w-0">
                <span className="text-sm font-semibold text-midnight tabular-nums">
                  #{getOrderCode(row)}
                </span>
                <span className="text-xs text-slate truncate">
                  {getBuyerEmail(row)}
                </span>
              </div>
              <StatusBadge status={row.status} />
            </div>
            <div className="flex items-center justify-between pt-2 border-t border-fog">
              <span className="text-sm font-bold text-midnight tabular-nums">
                {formatPaisa(row.amount)}
              </span>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setSelectedPayment(row)}
              >
                Inspect
              </Button>
            </div>
          </article>
        )}
      />

      {selectedPayment ? (
        <PaymentDetailsModal
          payment={selectedPayment}
          onClose={() => setSelectedPayment(null)}
        />
      ) : null}
    </div>
  );
}