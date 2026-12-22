"use client";

import Image from "next/image";
import { Download, Loader2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useEscapeKey } from "@/hooks/useEscapeKey";
import { formatDate } from "@/lib/format";
import type { RecentDownload } from "@/validations/order";

interface DownloadProgressState {
  downloadCount: number;
  lastDownloadedAt: string;
}

interface RecentDownloadsModalProps {
  downloads: RecentDownload[];
  activeKey: string | null;
  downloadUpdates: Record<string, DownloadProgressState>;
  onClose: () => void;
  onDownload: (orderId: string, productId: string) => Promise<void>;
}

export function RecentDownloadsModal({
  downloads,
  activeKey,
  downloadUpdates,
  onClose,
  onDownload,
}: RecentDownloadsModalProps) {
  useEscapeKey(true, onClose);

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-midnight/50 flex items-center justify-center p-4"
    >
      <Card
        role="dialog"
        aria-modal="true"
        aria-labelledby="recent-downloads-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg p-0 gap-0 shadow-[0_24px_48px_-12px_rgba(11,18,32,0.28)] max-h-[85vh] flex flex-col overflow-hidden"
      >
        {/* Header */}
        <div className="p-5 border-b border-fog flex items-start justify-between gap-3 shrink-0">
          <div className="flex flex-col gap-0.5">
            <h2
              id="recent-downloads-modal-title"
              className="font-heading text-h3 text-midnight"
            >
              Recently accessed downloads
            </h2>
            <span className="text-xs text-slate">
              Quick re-download for paid licenses (links expire in 2 minutes)
            </span>
          </div>

          <Button
            type="button"
            variant="outline"
            size="icon-sm"
            aria-label="Close recent downloads"
            onClick={onClose}
            className="bg-chalk hover:bg-fog shrink-0"
          >
            <X size={18} strokeWidth={1.75} aria-hidden="true" />
          </Button>
        </div>

        {/* Body */}
        <div className="p-5 flex-1 overflow-y-auto">
          {downloads.length === 0 ? (
            <div className="py-10 px-4 border border-fog rounded-input bg-chalk/40 text-center flex flex-col items-center gap-2">
              <Download
                size={22}
                strokeWidth={1.75}
                className="text-slate"
                aria-hidden="true"
              />
              <p className="text-sm font-semibold text-midnight">
                No downloads yet
              </p>
              <p className="text-xs text-slate max-w-xs">
                Files you download from My Purchases will appear here for quick access.
              </p>
            </div>
          ) : (
            <div className="flex flex-col divide-y divide-fog">
              {downloads.map((item) => {
                const key = `${item.orderId}:${item.productId}`;
                const isLoading = activeKey === key;
                const updated = downloadUpdates[key];
                const lastAt = updated?.lastDownloadedAt ?? item.lastDownloadedAt;
                const count = updated?.downloadCount ?? item.downloadCount;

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
                      onClick={() =>
                        onDownload(item.orderId, item.productId)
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
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 border-t border-fog bg-chalk/60 flex justify-end shrink-0">
          <Button type="button" variant="outline" size="sm" onClick={onClose}>
            Close
          </Button>
        </div>
      </Card>
    </div>
  );
}