"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Compass,
  Download,
  Loader2,
  PackageOpen,
  Receipt,
  ShoppingBag,
  Sparkles,
  Wallet,
} from "lucide-react";
import { requestSignedDownloadAction } from "@/actions/buyer";
import { StatusBadge } from "@/components/dashboard/StatusBadge";
import { useToast } from "@/components/shared/ToastProvider";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ROUTES } from "@/constants/domain";
import { formatDate, formatPaisa } from "@/lib/format";
import type { MyOrder, RecentDownload } from "@/validations/order";
import Image from "next/image";

interface BuyerOverviewViewProps {
  buyerName: string;
  orders: MyOrder[];
  recentDownloads: RecentDownload[];
}

interface DownloadProgressState {
  downloadCount: number;
  lastDownloadedAt: string;
}

function summarizeProducts(order: MyOrder): string {
  const first = order.items[0]?.titleSnapshot ?? "Digital product";
  if (order.items.length <= 1) return first;
  return `${first} + ${order.items.length - 1}`;
}

export function BuyerOverviewView({
  buyerName,
  orders,
  recentDownloads,
}: BuyerOverviewViewProps) {
  const { showToast } = useToast();
  const [activeKey, setActiveKey] = useState<string | null>(null);
  const [downloadUpdates, setDownloadUpdates] = useState<
    Record<string, DownloadProgressState>
  >({});

  const metrics = useMemo(() => {
    const paidOrders = orders.filter((item) => item.paymentStatus === "PAID");
    const now = new Date();
    const thisMonthCount = paidOrders.filter((item) => {
      const date = new Date(item.paidAt ?? item.createdAt);
      return (
        date.getUTCFullYear() === now.getUTCFullYear() &&
        date.getUTCMonth() === now.getUTCMonth()
      );
    }).length;

    const totalSpent = paidOrders.reduce(
      (sum, order) => sum + order.finalAmount,
      0,
    );

    const downloadableProducts = paidOrders.reduce(
      (sum, order) => sum + order.items.length,
      0,
    );

    const totalDownloadHits = paidOrders.reduce(
      (sum, order) =>
        sum +
        order.items.reduce((itemSum, entry) => {
          const override =
            downloadUpdates[`${order._id}:${entry.productId}`]?.downloadCount;
          return itemSum + (override ?? entry.downloadCount);
        }, 0),
      0,
    );

    return {
      totalPurchases: paidOrders.length,
      thisMonthCount,
      totalSpent,
      downloadableProducts,
      totalDownloadHits,
    };
  }, [orders, downloadUpdates]);

  const recentOrders = useMemo(() => orders.slice(0, 5), [orders]);

  async function handleDownload(orderId: string, productId: string) {
    const key = `${orderId}:${productId}`;
    setActiveKey(key);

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
          result.data.expiresInSeconds / 60,
        )} minutes.`,
        tone: "success",
      });
    } finally {
      setActiveKey(null);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Welcome Row */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h2 className="font-heading text-h2 text-midnight">
            Welcome back, {buyerName}
          </h2>
          <p className="text-sm text-slate">
            Track your digital asset orders, instant downloads, and active
            licenses.
          </p>
        </div>

        <Link
          href={ROUTES.explore}
          className={buttonVariants({ variant: "outline", size: "default" })}
        >
          <Compass size={17} strokeWidth={1.75} aria-hidden="true" />
          <span>Browse Marketplace</span>
        </Link>
      </div>

      {/* Four StatTiles */}
      <section
        aria-label="Buyer summary metrics"
        className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5"
      >
        <Card className="p-5 gap-3">
          <div className="flex items-start justify-between gap-2">
            <span className="text-xs sm:text-sm font-medium text-slate">
              Total purchases
            </span>
            <span className="w-9 h-9 rounded-input bg-sky text-midnight inline-flex items-center justify-center shrink-0">
              <Receipt size={18} strokeWidth={1.75} aria-hidden="true" />
            </span>
          </div>
          <span className="font-heading text-2xl sm:text-h2 text-midnight tabular-nums">
            {metrics.totalPurchases}
          </span>
          <span className="text-xs text-volt-deep font-medium">
            {metrics.thisMonthCount} orders this month
          </span>
        </Card>

        <Card className="p-5 gap-3">
          <div className="flex items-start justify-between gap-2">
            <span className="text-xs sm:text-sm font-medium text-slate">
              Total amount spent
            </span>
            <span className="w-9 h-9 rounded-input bg-mint text-midnight inline-flex items-center justify-center shrink-0">
              <Wallet size={18} strokeWidth={1.75} aria-hidden="true" />
            </span>
          </div>
          <span className="font-heading text-2xl sm:text-h2 text-midnight tabular-nums">
            {formatPaisa(metrics.totalSpent)}
          </span>
          <span className="text-xs text-slate">Paid via Stripe BDT</span>
        </Card>

        <Card className="p-5 gap-3">
          <div className="flex items-start justify-between gap-2">
            <span className="text-xs sm:text-sm font-medium text-slate">
              Downloadable assets
            </span>
            <span className="w-9 h-9 rounded-input bg-lilac text-midnight inline-flex items-center justify-center shrink-0">
              <ShoppingBag size={18} strokeWidth={1.75} aria-hidden="true" />
            </span>
          </div>
          <span className="font-heading text-2xl sm:text-h2 text-midnight tabular-nums">
            {metrics.downloadableProducts}
          </span>
          <span className="text-xs text-iris font-medium">
            Instant signed access
          </span>
        </Card>

        <Card className="p-5 gap-3">
          <div className="flex items-start justify-between gap-2">
            <span className="text-xs sm:text-sm font-medium text-slate">
              Total downloads
            </span>
            <span className="w-9 h-9 rounded-input bg-butter text-midnight inline-flex items-center justify-center shrink-0">
              <Download size={18} strokeWidth={1.75} aria-hidden="true" />
            </span>
          </div>
          <span className="font-heading text-2xl sm:text-h2 text-midnight tabular-nums">
            {metrics.totalDownloadHits}
          </span>
          <span className="text-xs text-slate">Across active orders</span>
        </Card>
      </section>

      {/* Two Columns: Recent purchases (8) + Recently accessed downloads (4) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <Card className="lg:col-span-8 p-5 sm:p-6 gap-4">
          <div className="flex items-center justify-between gap-4">
            <div className="flex flex-col gap-0.5">
              <h3 className="font-heading text-h3 text-midnight">
                Recent purchases
              </h3>
              <span className="text-xs text-slate">
                Your latest {recentOrders.length} orders
              </span>
            </div>
            <Link
              href={ROUTES.buyerPurchases}
              className="text-sm font-semibold text-iris hover:underline inline-flex items-center gap-1 shrink-0"
            >
              <span>View all</span>
              <ArrowRight size={15} strokeWidth={1.75} aria-hidden="true" />
            </Link>
          </div>

          {recentOrders.length === 0 ? (
            <div className="py-10 px-4 flex flex-col items-center text-center gap-3 border border-fog rounded-input bg-chalk/40">
              <div className="w-12 h-12 rounded-card bg-sky text-midnight inline-flex items-center justify-center">
                <PackageOpen size={22} strokeWidth={1.75} aria-hidden="true" />
              </div>
              <div className="flex flex-col gap-1 max-w-xs">
                <p className="font-heading text-h4 text-midnight">
                  No orders yet
                </p>
                <p className="text-xs text-slate">
                  Once you buy a UI kit, font, or code template, your orders
                  will appear here.
                </p>
              </div>
              <Link
                href={ROUTES.explore}
                className={buttonVariants({ variant: "default", size: "sm" })}
              >
                Explore Products
              </Link>
            </div>
          ) : (
            <>
              {/* Desktop Table */}
              <div className="hidden md:block border border-fog rounded-input overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-chalk border-b border-fog">
                      <th className="px-3 py-3 text-[11px] font-semibold uppercase tracking-wider text-slate">
                        Order ID
                      </th>
                      <th className="px-3 py-3 text-[11px] font-semibold uppercase tracking-wider text-slate">
                        Date
                      </th>
                      <th className="px-3 py-3 text-[11px] font-semibold uppercase tracking-wider text-slate">
                        Products
                      </th>
                      <th className="px-3 py-3 text-[11px] font-semibold uppercase tracking-wider text-slate">
                        Amount
                      </th>
                      <th className="px-3 py-3 text-[11px] font-semibold uppercase tracking-wider text-slate">
                        Status
                      </th>
                      <th className="px-3 py-3 text-[11px] font-semibold uppercase tracking-wider text-slate text-right">
                        Action
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-fog">
                    {recentOrders.map((order) => (
                      <tr
                        key={order._id}
                        className="hover:bg-chalk/60 transition-colors duration-micro"
                      >
                        <td className="px-3 py-3.5 text-sm font-semibold text-midnight tabular-nums whitespace-nowrap">
                          #{order.orderCode}
                        </td>
                        <td className="px-3 py-3.5 text-sm text-slate tabular-nums whitespace-nowrap">
                          {formatDate(order.paidAt ?? order.createdAt)}
                        </td>
                        <td className="px-3 py-3.5 text-sm text-midnight max-w-[220px] truncate">
                          {summarizeProducts(order)}
                        </td>
                        <td className="px-3 py-3.5 text-sm font-bold text-midnight tabular-nums whitespace-nowrap">
                          {formatPaisa(order.finalAmount)}
                        </td>
                        <td className="px-3 py-3.5">
                          <StatusBadge status={order.paymentStatus} />
                        </td>
                        <td className="px-3 py-3.5 text-right">
                          <Link
                            href={`${ROUTES.buyerPurchases}?order=${order._id}`}
                            className="text-sm font-semibold text-iris hover:underline"
                          >
                            View
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile Stacked Cards */}
              <div className="flex flex-col gap-3 md:hidden">
                {recentOrders.map((order) => (
                  <div
                    key={order._id}
                    className="border border-fog rounded-input p-3.5 flex flex-col gap-2.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-midnight tabular-nums">
                          #{order.orderCode}
                        </span>
                        <span className="text-xs text-slate tabular-nums">
                          {formatDate(order.paidAt ?? order.createdAt)}
                        </span>
                      </div>
                      <StatusBadge status={order.paymentStatus} />
                    </div>
                    <p className="text-sm text-midnight truncate">
                      {summarizeProducts(order)}
                    </p>
                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-fog">
                      <span className="text-sm font-bold text-midnight tabular-nums">
                        {formatPaisa(order.finalAmount)}
                      </span>
                      <Link
                        href={`${ROUTES.buyerPurchases}?order=${order._id}`}
                        className={buttonVariants({
                          variant: "outline",
                          size: "sm",
                        })}
                      >
                        View
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </Card>

        {/* Recently accessed downloads */}
        <Card className="lg:col-span-4 p-5 sm:p-6 gap-4">
          <div className="flex flex-col gap-0.5">
            <h3 className="font-heading text-h3 text-midnight">
              Recently accessed downloads
            </h3>
            <span className="text-xs text-slate">
              Quick re-download for paid licenses
            </span>
          </div>

          {recentDownloads.length === 0 ? (
            <div className="py-8 px-4 border border-fog rounded-input bg-chalk/40 text-center flex flex-col items-center gap-2">
              <Download
                size={20}
                strokeWidth={1.75}
                className="text-slate"
                aria-hidden="true"
              />
              <p className="text-xs text-slate">
                Files you download from My Purchases will appear here for quick
                access.
              </p>
            </div>
          ) : (
            <div className="flex flex-col divide-y divide-fog">
              {recentDownloads.map((item) => {
                const key = `${item.orderId}:${item.productId}`;
                const isLoading = activeKey === key;
                const updated = downloadUpdates[key];
                const lastAt =
                  updated?.lastDownloadedAt ?? item.lastDownloadedAt;

                return (
                  <div
                    key={key}
                    className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <Image
                        src={item.thumbnailSnapshot}
                        alt={item.titleSnapshot}
                        width={44}
                        height={44}
                        className="w-11 h-11 rounded-thumb object-cover border border-fog bg-chalk shrink-0"
                      />
                      <div className="flex flex-col gap-1 min-w-0">
                        <span className="text-sm font-semibold text-midnight truncate">
                          {item.titleSnapshot}
                        </span>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-lilac text-midnight text-[11px] font-semibold">
                            {item.fileTypeSnapshot}
                          </span>
                          <span className="text-xs text-slate tabular-nums">
                            {lastAt ? formatDate(lastAt) : `#${item.orderCode}`}
                          </span>
                        </div>
                      </div>
                    </div>

                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      disabled={isLoading || activeKey !== null}
                      onClick={() =>
                        handleDownload(item.orderId, item.productId)
                      }
                      aria-label={`Download ${item.titleSnapshot}`}
                      className="shrink-0 hover:bg-volt hover:border-volt"
                    >
                      {isLoading ? (
                        <Loader2
                          size={16}
                          strokeWidth={1.75}
                          className="animate-spin"
                          aria-hidden="true"
                        />
                      ) : (
                        <Download
                          size={16}
                          strokeWidth={1.75}
                          aria-hidden="true"
                        />
                      )}
                    </Button>
                  </div>
                );
              })}
            </div>
          )}
        </Card>
      </div>

      {/* Mint CTA Tile */}
      <section
        aria-label="Explore Marketplace"
        className="bg-mint text-midnight rounded-card p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-fog"
      >
        <div className="flex items-start sm:items-center gap-4 min-w-0">
          <div className="w-12 h-12 rounded-card bg-snow text-midnight inline-flex items-center justify-center shrink-0">
            <Sparkles size={22} strokeWidth={1.75} aria-hidden="true" />
          </div>
          <div className="flex flex-col gap-1">
            <h3 className="font-heading text-h4 sm:text-h3 text-midnight">
              Looking for your next asset?
            </h3>
            <p className="text-sm text-midnight/80">
              Browse verified UI kits, templates, source code, and e-books
              priced in ৳ BDT.
            </p>
          </div>
        </div>

        <Link
          href={ROUTES.explore}
          className={`${buttonVariants({ variant: "default", size: "default" })} shrink-0`}
        >
          <span>Explore Products</span>
          <ArrowRight size={17} strokeWidth={1.75} aria-hidden="true" />
        </Link>
      </section>
    </div>
  );
}
