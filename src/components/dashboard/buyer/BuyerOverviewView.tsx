"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Compass,
  Download,
  PackageOpen,
  Receipt,
  ShoppingBag,
  Sparkles,
  Star,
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
import {
  BuyerRecentDownloadsCard,
  type BuyerDownloadProgressState,
} from "./BuyerRecentDownloadsCard";
import { RecentDownloadsModal } from "./RecentDownloadsModal";

interface BuyerOverviewViewProps {
  buyerName: string;
  orders: MyOrder[];
  recentDownloads: RecentDownload[];
  totalReviews?: number;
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
  totalReviews = 0,
}: BuyerOverviewViewProps) {
  const { showToast } = useToast();
  const [activeKey, setActiveKey] = useState<string | null>(null);
  const [isDownloadsModalOpen, setIsDownloadsModalOpen] = useState(false);
  const [downloadUpdates, setDownloadUpdates] = useState<
    Record<string, BuyerDownloadProgressState>
  >({});

  const firstName = buyerName.trim().split(/\s+/)[0] || "Buyer";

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
      0
    );

    const downloadableProducts = paidOrders.reduce(
      (sum, order) => sum + order.items.length,
      0
    );

    return {
      totalPurchases: paidOrders.length,
      thisMonthCount,
      totalSpent,
      downloadableProducts,
    };
  }, [orders]);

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
          result.data.expiresInSeconds / 60
        )} minutes.`,
        tone: "success",
      });
    } finally {
      setActiveKey(null);
    }
  }

  return (
    <div className="flex flex-col gap-5">
      {/* Compact Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-col gap-0.5 min-w-0">
          <h2 className="font-heading text-lg sm:text-xl font-bold text-midnight truncate">
            Hi, {firstName}
          </h2>
          <p className="text-xs sm:text-sm text-slate">
            Orders, downloads, and reviews at a glance.
          </p>
        </div>

        <Link
          href={ROUTES.explore}
          className={`${buttonVariants({ variant: "outline", size: "sm" })} shrink-0`}
        >
          <Compass size={15} strokeWidth={1.75} aria-hidden="true" />
          <span>Browse Marketplace</span>
        </Link>
      </div>

      {/* Compact Four StatTiles */}
      <section
        aria-label="Buyer summary metrics"
        className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4"
      >
        <Card className="p-3.5 sm:p-4 gap-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate truncate">
              Total purchases
            </span>
            <span className="w-8 h-8 rounded-input bg-sky text-midnight inline-flex items-center justify-center shrink-0">
              <Receipt size={16} strokeWidth={1.75} aria-hidden="true" />
            </span>
          </div>
          <span className="font-heading text-lg sm:text-2xl font-bold text-midnight tabular-nums leading-tight">
            {metrics.totalPurchases}
          </span>
          <span className="text-[11px] text-volt-deep font-medium">
            {metrics.thisMonthCount} order{metrics.thisMonthCount === 1 ? "" : "s"} this month
          </span>
        </Card>

        <Card className="p-3.5 sm:p-4 gap-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate truncate">
              Total spent
            </span>
            <span className="w-8 h-8 rounded-input bg-mint text-midnight inline-flex items-center justify-center shrink-0">
              <Wallet size={16} strokeWidth={1.75} aria-hidden="true" />
            </span>
          </div>
          <span className="font-heading text-lg sm:text-2xl font-bold text-midnight tabular-nums leading-tight">
            {formatPaisa(metrics.totalSpent)}
          </span>
          <span className="text-[11px] text-slate">Paid via Stripe BDT</span>
        </Card>

        <Card className="p-3.5 sm:p-4 gap-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate truncate">
              Downloadable assets
            </span>
            <span className="w-8 h-8 rounded-input bg-lilac text-midnight inline-flex items-center justify-center shrink-0">
              <ShoppingBag size={16} strokeWidth={1.75} aria-hidden="true" />
            </span>
          </div>
          <span className="font-heading text-lg sm:text-2xl font-bold text-midnight tabular-nums leading-tight">
            {metrics.downloadableProducts}
          </span>
          <span className="text-[11px] text-iris font-medium">
            Instant signed access
          </span>
        </Card>

        <Card className="p-3.5 sm:p-4 gap-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate truncate">
              Total reviews
            </span>
            <span className="w-8 h-8 rounded-input bg-butter text-midnight inline-flex items-center justify-center shrink-0">
              <Star size={16} strokeWidth={1.75} aria-hidden="true" />
            </span>
          </div>
          <span className="font-heading text-lg sm:text-2xl font-bold text-midnight tabular-nums leading-tight">
            {totalReviews}
          </span>
          <Link
            href={ROUTES.buyerReviews}
            className="text-[11px] text-iris font-medium hover:underline w-fit"
          >
            View &amp; manage reviews
          </Link>
        </Card>
      </section>

      {/* Full-Width Recent Purchases Table */}
      <Card className="p-4 sm:p-6 gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-col gap-0.5">
            <h3 className="font-heading text-h4 sm:text-h3 text-midnight">
              Recent purchases
            </h3>
            <span className="text-xs text-slate">
              Your latest {recentOrders.length} order{recentOrders.length === 1 ? "" : "s"}
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-between sm:justify-end gap-3 w-full sm:w-auto shrink-0">
            <Button
              type="button"
              variant="default"
              size="sm"
              onClick={() => setIsDownloadsModalOpen(true)}
            >
              <Download size={14} strokeWidth={1.75} aria-hidden="true" />
              <span>Quick Downloads</span>
              <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-midnight text-snow text-[11px] font-semibold tabular-nums">
                {recentDownloads.length}
              </span>
            </Button>

            <Link
              href={ROUTES.buyerPurchases}
              className="text-sm font-semibold text-iris hover:underline inline-flex items-center gap-1"
            >
              <span>View all</span>
              <ArrowRight size={15} strokeWidth={1.75} aria-hidden="true" />
            </Link>
          </div>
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
                Once you buy a UI kit, font, or code template, your orders will appear here.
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
            {/* Desktop Full-Width Table */}
            <div className="hidden md:block border border-fog rounded-input overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-chalk border-b border-fog">
                    <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-slate whitespace-nowrap">
                      Order ID
                    </th>
                    <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-slate whitespace-nowrap">
                      Date
                    </th>
                    <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-slate">
                      Products
                    </th>
                    <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-slate whitespace-nowrap">
                      Amount
                    </th>
                    <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-slate whitespace-nowrap">
                      Status
                    </th>
                    <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-slate text-right whitespace-nowrap">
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
                      <td className="px-4 py-3.5 text-sm font-semibold text-midnight tabular-nums whitespace-nowrap">
                        #{order.orderCode}
                      </td>
                      <td className="px-4 py-3.5 text-sm text-slate tabular-nums whitespace-nowrap">
                        {formatDate(order.paidAt ?? order.createdAt)}
                      </td>
                      <td className="px-4 py-3.5 text-sm text-midnight max-w-[320px] truncate">
                        {summarizeProducts(order)}
                      </td>
                      <td className="px-4 py-3.5 text-sm font-bold text-midnight tabular-nums whitespace-nowrap">
                        {formatPaisa(order.finalAmount)}
                      </td>
                      <td className="px-4 py-3.5">
                        <StatusBadge status={order.paymentStatus} />
                      </td>
                      <td className="px-4 py-3.5 text-right">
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

      {/* Recently Accessed Downloads Section */}
      <BuyerRecentDownloadsCard
        downloads={recentDownloads}
        activeKey={activeKey}
        downloadUpdates={downloadUpdates}
        onDownload={handleDownload}
      />

      {/* Compact Mint CTA Tile */}
      <section
        aria-label="Explore Marketplace"
        className="bg-mint text-midnight rounded-card px-4 sm:px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-fog"
      >
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="w-10 h-10 rounded-input bg-snow text-midnight inline-flex items-center justify-center shrink-0">
            <Sparkles size={19} strokeWidth={1.75} aria-hidden="true" />
          </div>
          <div className="flex flex-col gap-0.5 min-w-0">
            <h3 className="font-heading text-base font-bold text-midnight">
              Looking for your next asset?
            </h3>
            <p className="text-xs sm:text-sm text-midnight/80 sm:truncate">
              Browse verified UI kits, templates, source code, and e-books priced in ৳ BDT.
            </p>
          </div>
        </div>

        <Link
          href={ROUTES.explore}
          className={`${buttonVariants({ variant: "default", size: "sm" })} shrink-0`}
        >
          <span>Explore Products</span>
          <ArrowRight size={15} strokeWidth={1.75} aria-hidden="true" />
        </Link>
      </section>

      {isDownloadsModalOpen ? (
        <RecentDownloadsModal
          downloads={recentDownloads}
          activeKey={activeKey}
          downloadUpdates={downloadUpdates}
          onClose={() => setIsDownloadsModalOpen(false)}
          onDownload={handleDownload}
        />
      ) : null}
    </div>
  );
}