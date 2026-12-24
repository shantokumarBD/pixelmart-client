"use client";

import Image from "next/image";
import Link from "next/link";
import { Download, Loader2 } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ROUTES } from "@/constants/domain";
import { formatDate } from "@/lib/format";
import type { RecentDownload } from "@/validations/order";

export interface BuyerDownloadProgressState {
  downloadCount: number;
  lastDownloadedAt: string;
}

interface BuyerRecentDownloadsCardProps {
  downloads: RecentDownload[];
  activeKey: string | null;
  downloadUpdates: Record<string, BuyerDownloadProgressState>;
  onDownload: (orderId: string, productId: string) => Promise<void>;
}

export function BuyerRecentDownloadsCard({
  downloads,
  activeKey,
  downloadUpdates,
  onDownload,
}: BuyerRecentDownloadsCardProps) {
  return (
    <Card className="p-5 sm:p-6 gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-col gap-0.5">
          <h3 className="font-heading text-h4 sm:text-h3 text-midnight">
            Recently accessed downloads
          </h3>
          <span className="text-xs text-slate">
            Your latest downloaded files with quick re-download access
          </span>
        </div>

        <Link
          href={ROUTES.buyerPurchases}
          className={buttonVariants({ variant: "outline", size: "sm" })}
        >
          Manage licenses
        </Link>
      </div>

      {downloads.length === 0 ? (
        <div className="py-8 px-4 border border-fog rounded-input bg-chalk/40 text-center flex flex-col items-center gap-2">
          <Download
            size={20}
            strokeWidth={1.75}
            className="text-slate"
            aria-hidden="true"
          />
          <p className="text-sm font-semibold text-midnight">
            No downloads yet
          </p>
          <p className="text-xs text-slate max-w-sm">
            Digital files you download from My Purchases will appear here automatically.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {downloads.map((item) => {
            const key = `${item.orderId}:${item.productId}`;
            const isLoading = activeKey === key;
            const updated = downloadUpdates[key];
            const lastAt = updated?.lastDownloadedAt ?? item.lastDownloadedAt;
            const count = updated?.downloadCount ?? item.downloadCount;

            return (
              <div
                key={key}
                className="border border-fog rounded-input p-3.5 bg-chalk/30 flex items-center justify-between gap-3"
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
                        {" · "}
                        {count}x
                      </span>
                    </div>
                  </div>
                </div>

                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  disabled={isLoading || activeKey !== null}
                  onClick={() => onDownload(item.orderId, item.productId)}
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
  );
}