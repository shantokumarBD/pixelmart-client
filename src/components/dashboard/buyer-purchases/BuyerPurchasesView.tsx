"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Compass, Receipt } from "lucide-react";
import { requestSignedDownloadAction } from "@/actions/buyer";
import {
  DataTable,
  type DataTableColumn,
  type DataTableFilterChip,
} from "@/components/dashboard/DataTable";
import { StatusBadge } from "@/components/dashboard/StatusBadge";
import { useToast } from "@/components/shared/ToastProvider";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ROUTES, type PaymentStatus } from "@/constants/domain";
import { formatDate, formatPaisa } from "@/lib/format";
import type { MyOrder, OrdersMeta } from "@/validations/order";
import {
  OrderDetailsModal,
  type DownloadProgress,
} from "./OrderDetailsModal";

type StatusFilter = "ALL" | PaymentStatus;

interface BuyerPurchasesViewProps {
  orders: MyOrder[];
  meta: OrdersMeta;
  initialSelectedOrderId?: string;
}

function summarizeOrderLabel(order: MyOrder): string {
  const first = order.items[0]?.titleSnapshot ?? "Digital product";
  if (order.items.length <= 1) return first;
  return `${first} & ${order.items.length - 1} more`;
}

export function BuyerPurchasesView({
  orders,
  meta,
  initialSelectedOrderId,
}: BuyerPurchasesViewProps) {
  const router = useRouter();
  const { showToast } = useToast();

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(
    initialSelectedOrderId ?? null
  );
  const [activeDownloadKey, setActiveDownloadKey] = useState<string | null>(
    null
  );
  const [downloadUpdates, setDownloadUpdates] = useState<
    Record<string, DownloadProgress>
  >({});
  const [recentLinkKeys, setRecentLinkKeys] = useState<Record<string, boolean>>(
    {}
  );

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
      const matchesCode = order.orderCode.toLowerCase().includes(q);
      const matchesProduct = order.items.some((item) =>
        item.titleSnapshot.toLowerCase().includes(q)
      );
      return matchesCode || matchesProduct;
    });
  }, [orders, statusFilter, searchQuery]);

  const selectedOrder = useMemo(
    () => orders.find((order) => order._id === selectedOrderId) ?? null,
    [orders, selectedOrderId]
  );

  async function handleDownload(orderId: string, productId: string) {
    const key = `${orderId}:${productId}`;
    setActiveDownloadKey(key);

    try {
      const result = await requestSignedDownloadAction(orderId, productId);
      if (!result.success) {
        showToast({
          title: "Download unavailable",
          description: result.message,
          tone: "error",
        });
        return;
      }

      setDownloadUpdates((prev) => ({
        ...prev,
        [key]: {
          downloadCount: result.data.downloadCount,
          lastDownloadedAt: result.data.lastDownloadedAt,
        },
      }));

      setRecentLinkKeys((prev) => ({
        ...prev,
        [key]: true,
      }));

      const anchor = document.createElement("a");
      anchor.href = result.data.downloadUrl;
      anchor.target = "_blank";
      anchor.rel = "noopener noreferrer";
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();

      showToast({
        title: "Secure download started",
        description: `Link for ${result.data.fileName} expires in ${Math.round(
          result.data.expiresInSeconds / 60
        )} minutes.`,
        tone: "success",
      });
    } finally {
      setActiveDownloadKey(null);
    }
  }

  function handlePageChange(nextPage: number) {
    router.push(`${ROUTES.buyerPurchases}?page=${nextPage}`);
  }

  const columns: DataTableColumn<MyOrder>[] = [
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
      key: "date",
      header: "Purchase Date",
      cell: (row) => (
        <span className="text-sm text-slate tabular-nums whitespace-nowrap">
          {formatDate(row.paidAt ?? row.createdAt)}
        </span>
      ),
    },
    {
      key: "products",
      header: "Purchased Products",
      cell: (row) => {
        const previewItems = row.items.slice(0, 2);
        const extraCount = row.items.length - previewItems.length;

        return (
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex items-center -space-x-2 shrink-0">
              {previewItems.map((item) => (
                <Image
                  key={item.productId}
                  src={item.thumbnailSnapshot}
                  alt={item.titleSnapshot}
                  width={36}
                  height={36}
                  className="w-9 h-9 rounded-input object-cover border-2 border-snow bg-chalk"
                />
              ))}
              {extraCount > 0 ? (
                <span className="w-9 h-9 rounded-input border-2 border-snow bg-chalk text-xs font-semibold text-midnight inline-flex items-center justify-center tabular-nums">
                  +{extraCount}
                </span>
              ) : null}
            </div>
            <span className="text-sm text-midnight truncate max-w-[240px]">
              {summarizeOrderLabel(row)}
            </span>
          </div>
        );
      },
    },
    {
      key: "total",
      header: "Total Amount",
      align: "right",
      cell: (row) => (
        <span className="text-sm font-bold text-midnight tabular-nums whitespace-nowrap">
          {formatPaisa(row.finalAmount)}
        </span>
      ),
    },
    {
      key: "paymentStatus",
      header: "Payment",
      cell: (row) => <StatusBadge status={row.paymentStatus} />,
    },
    {
      key: "orderStatus",
      header: "Status",
      cell: (row) => <StatusBadge status={row.orderStatus} />,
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
          onClick={() => setSelectedOrderId(row._id)}
        >
          <span>View</span>
          <ArrowRight size={14} strokeWidth={1.75} aria-hidden="true" />
        </Button>
      ),
    },
  ];

  if (orders.length === 0 && meta.total === 0) {
    return (
      <Card className="p-8 sm:p-12 items-center text-center gap-4">
        <div className="w-16 h-16 rounded-card bg-sky text-midnight inline-flex items-center justify-center">
          <Receipt size={28} strokeWidth={1.75} aria-hidden="true" />
        </div>
        <div className="flex flex-col gap-1.5 max-w-sm">
          <h2 className="font-heading text-h3 text-midnight">
            No purchases yet
          </h2>
          <p className="text-sm text-slate">
            When you buy UI kits, fonts, or code templates on PixelMart, your receipts and instant downloads will appear here.
          </p>
        </div>
        <Link
          href={ROUTES.explore}
          className={buttonVariants({ variant: "default", size: "default" })}
        >
          <Compass size={17} strokeWidth={1.75} aria-hidden="true" />
          <span>Explore Products</span>
        </Link>
      </Card>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-1">
        <h2 className="font-heading text-h2 text-midnight">Order History</h2>
        <p className="text-sm text-slate">
          Track your digital asset orders, payment receipts, and instant signed downloads.
        </p>
      </div>

      <DataTable
        rows={filteredOrders}
        columns={columns}
        getRowId={(row) => row._id}
        searchValue={searchQuery}
        onSearchChange={setSearchQuery}
        searchPlaceholder="Search by order ID or product..."
        filterChips={filterChips}
        activeFilter={statusFilter}
        onFilterChange={(val) => setStatusFilter(val as StatusFilter)}
        emptyTitle="No matching orders"
        emptyDescription="Try clearing your search or selecting another payment status."
        pagination={
          meta.totalPages > 1
            ? {
                page: meta.page,
                limit: meta.limit,
                total: meta.total,
                totalPages: meta.totalPages,
                onPageChange: handlePageChange,
              }
            : undefined
        }
        renderMobileCard={(row) => (
          <article className="bg-chalk/40 border border-fog rounded-thumb p-4 flex flex-col gap-3">
            <div className="flex items-start justify-between gap-2">
              <div className="flex flex-col gap-0.5">
                <span className="text-sm font-semibold text-midnight tabular-nums">
                  #{row.orderCode}
                </span>
                <span className="text-xs text-slate tabular-nums">
                  {formatDate(row.paidAt ?? row.createdAt)}
                </span>
              </div>
              <StatusBadge status={row.paymentStatus} />
            </div>

            <div className="flex items-center gap-3 min-w-0">
              {row.items[0] ? (
                <Image
                  src={row.items[0].thumbnailSnapshot}
                  alt={row.items[0].titleSnapshot}
                  width={44}
                  height={44}
                  className="w-11 h-11 rounded-thumb object-cover border border-fog bg-chalk shrink-0"
                />
              ) : null}
              <span className="text-sm text-midnight truncate">
                {summarizeOrderLabel(row)}
              </span>
            </div>

            <div className="flex items-center justify-between gap-2 pt-2 border-t border-fog">
              <span className="text-sm font-bold text-midnight tabular-nums">
                {formatPaisa(row.finalAmount)}
              </span>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setSelectedOrderId(row._id)}
              >
                <span>View</span>
                <ArrowRight size={14} strokeWidth={1.75} aria-hidden="true" />
              </Button>
            </div>
          </article>
        )}
      />

      {selectedOrder ? (
        <OrderDetailsModal
          order={selectedOrder}
          activeDownloadKey={activeDownloadKey}
          downloadUpdates={downloadUpdates}
          recentLinkKeys={recentLinkKeys}
          onClose={() => setSelectedOrderId(null)}
          onDownload={handleDownload}
        />
      ) : null}
    </div>
  );
}