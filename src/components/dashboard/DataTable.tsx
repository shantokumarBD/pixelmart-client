"use client";

import { useState, type ReactNode } from "react";
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronsUpDown,
  ChevronUp,
  PackageOpen,
  Search,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export interface DataTableColumn<T> {
  key: string;
  header: string;
  align?: "left" | "right";
  sortable?: boolean;
  cell: (row: T) => ReactNode;
}

export interface DataTableFilterChip {
  value: string;
  label: string;
  count?: number;
}

export interface DataTablePagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

interface DataTableProps<T> {
  rows: T[];
  columns: DataTableColumn<T>[];
  getRowId: (row: T) => string;
  isLoading?: boolean;
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  searchPlaceholder?: string;
  filterChips?: DataTableFilterChip[];
  activeFilter?: string;
  onFilterChange?: (value: string) => void;
  toolbarActions?: ReactNode;
  sortKey?: string;
  sortDir?: "asc" | "desc";
  onSortChange?: (key: string) => void;
  renderExpandedRow?: (row: T) => ReactNode;
  renderMobileCard?: (row: T) => ReactNode;
  emptyTitle?: string;
  emptyDescription?: string;
  pagination?: DataTablePagination;
}

export function DataTable<T>({
  rows,
  columns,
  getRowId,
  isLoading = false,
  searchValue,
  onSearchChange,
  searchPlaceholder = "Search...",
  filterChips,
  activeFilter,
  onFilterChange,
  toolbarActions,
  sortKey,
  sortDir = "desc",
  onSortChange,
  renderExpandedRow,
  renderMobileCard,
  emptyTitle = "Nothing here yet",
  emptyDescription = "No records match your current filters.",
  pagination,
}: DataTableProps<T>) {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const hasToolbar =
    Boolean(onSearchChange) ||
    Boolean(filterChips && filterChips.length > 0) ||
    Boolean(toolbarActions);

  const colSpan = columns.length + (renderExpandedRow ? 1 : 0);

  function toggleExpand(id: string) {
    setExpandedId((prev) => (prev === id ? null : id));
  }

  return (
    <Card className="p-0 gap-0">
      {/* Toolbar */}
      {hasToolbar ? (
        <div className="p-4 sm:p-6 border-b border-fog flex flex-wrap items-center justify-between gap-3 sm:gap-4">
          <div className="flex flex-wrap items-center gap-3 flex-1 min-w-0 w-full sm:w-auto">
            {onSearchChange ? (
              <div className="relative flex items-center w-full sm:w-72">
                <Search
                  size={18}
                  strokeWidth={1.75}
                  className="absolute left-3.5 text-slate pointer-events-none"
                  aria-hidden="true"
                />
                <Input
                  type="search"
                  value={searchValue ?? ""}
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder={searchPlaceholder}
                  aria-label={searchPlaceholder}
                  className="h-11 pl-10 bg-chalk"
                />
              </div>
            ) : null}

            {filterChips && filterChips.length > 0 && onFilterChange ? (
              <div
                className="flex flex-wrap items-center gap-2"
                role="group"
                aria-label="Status filters"
              >
                {filterChips.map((chip) => {
                  const isActive = activeFilter === chip.value;
                  return (
                    <Button
                      key={chip.value}
                      type="button"
                      variant={isActive ? "default" : "outline"}
                      size="sm"
                      onClick={() => onFilterChange(chip.value)}
                    >
                      {chip.label}
                      {typeof chip.count === "number" ? ` (${chip.count})` : ""}
                    </Button>
                  );
                })}
              </div>
            ) : null}
          </div>

          {toolbarActions ? (
            <div className="flex flex-wrap items-center gap-2.5 min-w-0 max-w-full w-full sm:w-auto">
              {toolbarActions}
            </div>
          ) : null}
        </div>
      ) : null}

      {/* Loading Skeleton */}
      {isLoading ? (
        <div className="p-6 flex flex-col gap-3" aria-label="Loading rows">
          {[1, 2, 3, 4].map((item) => (
            <div
              key={item}
              className="h-14 rounded-input bg-chalk border border-fog animate-pulse"
            />
          ))}
        </div>
      ) : rows.length === 0 ? (
        /* Empty State */
        <div className="px-6 py-14 flex flex-col items-center justify-center text-center gap-3">
          <div className="w-12 h-12 rounded-full bg-lilac text-iris inline-flex items-center justify-center">
            <PackageOpen size={22} strokeWidth={1.75} aria-hidden="true" />
          </div>
          <h3 className="font-heading text-h4 text-midnight">{emptyTitle}</h3>
          <p className="text-sm text-slate max-w-md">{emptyDescription}</p>
        </div>
      ) : (
        <>
          {/* Desktop Table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-fog bg-chalk">
                  {renderExpandedRow ? (
                    <th scope="col" className="w-12 py-3.5 pl-6 pr-2">
                      <span className="sr-only">Expand</span>
                    </th>
                  ) : null}
                  {columns.map((col, idx) => {
                    const isSorted = sortKey === col.key;
                    const paddingClass =
                      idx === 0 && !renderExpandedRow
                        ? "pl-6 pr-4"
                        : idx === columns.length - 1
                        ? "pl-4 pr-6"
                        : "px-4";

                    return (
                      <th
                        key={col.key}
                        scope="col"
                        className={`py-3.5 ${paddingClass} font-heading text-eyebrow uppercase text-slate ${
                          col.align === "right" ? "text-right" : "text-left"
                        }`}
                      >
                        {col.sortable && onSortChange ? (
                          <button
                            type="button"
                            onClick={() => onSortChange(col.key)}
                            className={`inline-flex items-center gap-1 hover:text-midnight cursor-pointer ${
                              col.align === "right" ? "ml-auto justify-end" : ""
                            } ${isSorted ? "text-midnight" : ""}`}
                          >
                            <span>{col.header}</span>
                            {isSorted ? (
                              sortDir === "asc" ? (
                                <ArrowUp
                                  size={14}
                                  strokeWidth={2}
                                  className="text-iris"
                                  aria-hidden="true"
                                />
                              ) : (
                                <ArrowDown
                                  size={14}
                                  strokeWidth={2}
                                  className="text-iris"
                                  aria-hidden="true"
                                />
                              )
                            ) : (
                              <ChevronsUpDown
                                size={14}
                                strokeWidth={1.75}
                                aria-hidden="true"
                              />
                            )}
                          </button>
                        ) : (
                          col.header
                        )}
                      </th>
                    );
                  })}
                </tr>
              </thead>

              <tbody className="divide-y divide-fog">
                {rows.map((row) => {
                  const id = getRowId(row);
                  const isExpanded = expandedId === id;

                  return (
                    <RowGroup
                      key={id}
                      row={row}
                      id={id}
                      columns={columns}
                      colSpan={colSpan}
                      isExpanded={isExpanded}
                      onToggleExpand={
                        renderExpandedRow ? () => toggleExpand(id) : undefined
                      }
                      expandedContent={
                        isExpanded && renderExpandedRow
                          ? renderExpandedRow(row)
                          : null
                      }
                    />
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Stacked Cards */}
          <div className="md:hidden p-4 flex flex-col gap-3">
            {rows.map((row) => {
              const id = getRowId(row);
              if (renderMobileCard) {
                return <div key={id}>{renderMobileCard(row)}</div>;
              }
              return (
                <article
                  key={id}
                  className="bg-chalk/50 border border-fog rounded-thumb p-4 flex flex-col gap-2.5"
                >
                  {columns.map((col) => (
                    <div
                      key={col.key}
                      className="flex items-center justify-between gap-3"
                    >
                      <span className="text-xs font-medium text-slate">
                        {col.header}
                      </span>
                      <div className="text-sm text-midnight text-right">
                        {col.cell(row)}
                      </div>
                    </div>
                  ))}
                </article>
              );
            })}
          </div>
        </>
      )}

      {/* Footer Pagination */}
      {pagination && pagination.totalPages > 1 ? (
        <div className="px-4 sm:px-6 py-4 border-t border-fog flex flex-wrap items-center justify-between gap-4">
          <span className="text-xs font-medium text-slate tabular-nums">
            Showing {(pagination.page - 1) * pagination.limit + 1} to{" "}
            {Math.min(pagination.page * pagination.limit, pagination.total)} of{" "}
            {pagination.total}
          </span>

          <nav aria-label="Pagination" className="inline-flex items-center gap-1.5">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={pagination.page <= 1}
              onClick={() => pagination.onPageChange(pagination.page - 1)}
            >
              <ChevronLeft size={15} strokeWidth={1.75} aria-hidden="true" />
              <span>Previous</span>
            </Button>

            <span className="px-2.5 text-xs font-semibold text-midnight tabular-nums">
              {pagination.page} / {pagination.totalPages}
            </span>

            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={pagination.page >= pagination.totalPages}
              onClick={() => pagination.onPageChange(pagination.page + 1)}
            >
              <span>Next</span>
              <ChevronRight size={15} strokeWidth={1.75} aria-hidden="true" />
            </Button>
          </nav>
        </div>
      ) : null}
    </Card>
  );
}

interface RowGroupProps<T> {
  row: T;
  id: string;
  columns: DataTableColumn<T>[];
  colSpan: number;
  isExpanded: boolean;
  onToggleExpand?: () => void;
  expandedContent: ReactNode;
}

function RowGroup<T>({
  row,
  id,
  columns,
  colSpan,
  isExpanded,
  onToggleExpand,
  expandedContent,
}: RowGroupProps<T>) {
  return (
    <>
      <tr className="hover:bg-chalk transition-colors duration-micro">
        {onToggleExpand ? (
          <td className="py-4 pl-6 pr-2">
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              onClick={onToggleExpand}
              aria-expanded={isExpanded}
              aria-label={isExpanded ? `Collapse row ${id}` : `Expand row ${id}`}
              className="size-8 bg-chalk hover:bg-fog"
            >
              {isExpanded ? (
                <ChevronUp size={17} strokeWidth={1.75} aria-hidden="true" />
              ) : (
                <ChevronDown size={17} strokeWidth={1.75} aria-hidden="true" />
              )}
            </Button>
          </td>
        ) : null}

        {columns.map((col, idx) => {
          const paddingClass =
            idx === 0 && !onToggleExpand
              ? "pl-6 pr-4"
              : idx === columns.length - 1
              ? "pl-4 pr-6"
              : "px-4";

          return (
            <td
              key={col.key}
              className={`py-4 ${paddingClass} text-sm text-midnight ${
                col.align === "right" ? "text-right" : "text-left"
              }`}
            >
              {col.cell(row)}
            </td>
          );
        })}
      </tr>

      {expandedContent ? (
        <tr className="bg-chalk">
          <td colSpan={colSpan} className="px-6 py-4">
            {expandedContent}
          </td>
        </tr>
      ) : null}
    </>
  );
}