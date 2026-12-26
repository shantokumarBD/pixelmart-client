"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import type { PaginationMeta } from "@/lib/api/catalog";

interface ProductPaginationProps {
  meta: PaginationMeta;
  onPageChange: (page: number) => void;
}

export function ProductPagination({
  meta,
  onPageChange,
}: ProductPaginationProps) {
  if (meta.totalPages <= 1) {
    return null;
  }

  const pages = Array.from({ length: meta.totalPages }, (_, i) => i + 1);

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-fog">
      <p className="font-caption text-caption text-slate tabular-nums">
        Page {meta.page} of {meta.totalPages} · {meta.total} products
      </p>

      <div className="flex flex-wrap items-center justify-end gap-1.5">
        <button
          type="button"
          disabled={meta.page <= 1}
          onClick={() => onPageChange(meta.page - 1)}
          aria-label="Previous page"
          className="inline-flex items-center justify-center w-10 h-10 sm:w-9 sm:h-9 rounded-full bg-snow border border-fog text-midnight hover:bg-chalk disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
        >
          <ChevronLeft size={17} strokeWidth={1.75} aria-hidden="true" />
        </button>

        {pages.map((pageNumber) => {
          const isCurrent = pageNumber === meta.page;

          return (
            <button
              key={pageNumber}
              type="button"
              onClick={() => onPageChange(pageNumber)}
              aria-current={isCurrent ? "page" : undefined}
              className={`inline-flex items-center justify-center min-w-[40px] h-10 sm:min-w-[36px] sm:h-9 px-3 rounded-full font-label text-label-sm tabular-nums transition-colors duration-micro cursor-pointer ${
                isCurrent
                  ? "bg-midnight text-snow"
                  : "bg-snow border border-fog text-midnight hover:bg-chalk"
              }`}
            >
              {pageNumber}
            </button>
          );
        })}

        <button
          type="button"
          disabled={meta.page >= meta.totalPages}
          onClick={() => onPageChange(meta.page + 1)}
          aria-label="Next page"
          className="inline-flex items-center justify-center w-10 h-10 sm:w-9 sm:h-9 rounded-full bg-snow border border-fog text-midnight hover:bg-chalk disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
        >
          <ChevronRight size={17} strokeWidth={1.75} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}