"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { BadgeCheck, Percent, ShoppingBag, Wallet } from "lucide-react";
import {
  DataTable,
  type DataTableColumn,
} from "@/components/dashboard/DataTable";
import { Card } from "@/components/ui/card";
import { formatDate, formatPaisa } from "@/lib/format";
import type { SellerSaleItem } from "@/validations/analytics";

interface SellerSalesViewProps {
  sales: SellerSaleItem[];
}

function getNetGrossAmount(item: SellerSaleItem): number {
  return item.commissionAmount + item.sellerNetAmount;
}

export function SellerSalesView({ sales }: SellerSalesViewProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedProduct, setSelectedProduct] = useState("ALL");

  const products = useMemo(() => {
    const map = new Map<string, string>();
    for (const item of sales) {
      if (!map.has(item.productId)) {
        map.set(item.productId, item.titleSnapshot);
      }
    }
    return Array.from(map.entries()).map(([id, title]) => ({ id, title }));
  }, [sales]);

  const filteredSales = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return sales.filter((item) => {
      if (selectedProduct !== "ALL" && item.productId !== selectedProduct) {
        return false;
      }
      if (!q) return true;
      return (
        item.orderCode.toLowerCase().includes(q) ||
        item.titleSnapshot.toLowerCase().includes(q) ||
        item.buyerEmail.toLowerCase().includes(q)
      );
    });
  }, [sales, searchQuery, selectedProduct]);

  const summary = useMemo(() => {
    let gross = 0;
    let commission = 0;
    let net = 0;

    for (const item of filteredSales) {
      gross += getNetGrossAmount(item);
      commission += item.commissionAmount;
      net += item.sellerNetAmount;
    }

    return { gross, commission, net, count: filteredSales.length };
  }, [filteredSales]);

  const columns: DataTableColumn<SellerSaleItem>[] = [
    {
      key: "order",
      header: "Order ID",
      cell: (row) => (
        <span className="text-sm font-semibold text-midnight tabular-nums whitespace-nowrap">
          #{row.orderCode}
        </span>
      ),
    },
    {
      key: "product",
      header: "Product",
      cell: (row) => (
        <div className="flex items-center gap-3 min-w-0">
          <Image
            src={row.thumbnailSnapshot}
            alt={row.titleSnapshot}
            width={40}
            height={40}
            className="w-10 h-10 rounded-thumb object-cover border border-fog bg-chalk shrink-0"
          />
          <div className="flex flex-col min-w-0">
            <span className="text-sm font-semibold text-midnight truncate max-w-[200px]">
              {row.titleSnapshot}
            </span>
            <span className="text-xs text-slate truncate">
              {row.fileTypeSnapshot} · {row.buyerEmail}
            </span>
          </div>
        </div>
      ),
    },
    {
      key: "date",
      header: "Purchase Date",
      cell: (row) => (
        <span className="text-xs text-slate tabular-nums whitespace-nowrap">
          {row.paidAt ? formatDate(row.paidAt) : "—"}
        </span>
      ),
    },
    {
      key: "quantity",
      header: "Qty",
      align: "right",
      cell: (row) => (
        <span className="text-sm font-semibold text-midnight tabular-nums">
          {row.quantity}
        </span>
      ),
    },
    {
      key: "gross",
      header: "Gross Sale",
      align: "right",
      cell: (row) => {
        const netGross = getNetGrossAmount(row);
        return (
          <div className="flex flex-col items-end tabular-nums whitespace-nowrap">
            <span className="text-sm text-midnight">
              {formatPaisa(netGross)}
            </span>
            {netGross < row.unitPrice ? (
              <span className="text-[10px] text-slate line-through">
                {formatPaisa(row.unitPrice)}
              </span>
            ) : null}
          </div>
        );
      },
    },
    {
      key: "commission",
      header: "Commission (10%)",
      align: "right",
      cell: (row) => (
        <span className="text-sm text-slate tabular-nums whitespace-nowrap">
          -{formatPaisa(row.commissionAmount)}
        </span>
      ),
    },
    {
      key: "net",
      header: "Net Earnings (90%)",
      align: "right",
      cell: (row) => (
        <span className="text-sm font-bold text-midnight tabular-nums whitespace-nowrap">
          {formatPaisa(row.sellerNetAmount)}
        </span>
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex flex-col gap-0.5">
          <h2 className="font-heading text-h2 text-midnight">
            Sales &amp; Order Ledger
          </h2>
          <p className="text-sm text-slate">
            Completed digital asset orders, 10% platform fee, and your 90% net earnings.
          </p>
        </div>

        <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-snow border border-fog text-xs text-slate">
          <BadgeCheck
            size={15}
            strokeWidth={1.75}
            className="text-success"
            aria-hidden="true"
          />
          <span>Based on paid orders only</span>
        </span>
      </div>

      {/* Summary Tiles */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="p-4 sm:p-5 flex-row items-center justify-between gap-3">
          <div className="flex flex-col gap-0.5 min-w-0">
            <span className="text-xs text-slate">Gross sales</span>
            <span className="font-heading text-xl xl:text-2xl font-bold text-midnight tabular-nums">
              {formatPaisa(summary.gross)}
            </span>
            <span className="text-xs text-slate tabular-nums">
              {summary.count} paid sale{summary.count === 1 ? "" : "s"}
            </span>
          </div>
          <span className="w-10 h-10 rounded-input bg-lilac border border-fog text-midnight inline-flex items-center justify-center shrink-0">
            <ShoppingBag size={19} strokeWidth={1.75} aria-hidden="true" />
          </span>
        </Card>

        <Card className="p-4 sm:p-5 flex-row items-center justify-between gap-3">
          <div className="flex flex-col gap-0.5 min-w-0">
            <span className="text-xs text-slate">Platform commission (10%)</span>
            <span className="font-heading text-xl xl:text-2xl font-bold text-midnight tabular-nums">
              {formatPaisa(summary.commission)}
            </span>
            <span className="text-xs text-slate">Flat 10% PixelMart fee</span>
          </div>
          <span className="w-10 h-10 rounded-input bg-sky border border-fog text-midnight inline-flex items-center justify-center shrink-0">
            <Percent size={19} strokeWidth={1.75} aria-hidden="true" />
          </span>
        </Card>

        <Card className="p-4 sm:p-5 flex-row items-center justify-between gap-3 bg-volt/35 sm:col-span-2 md:col-span-1 lg:col-span-1">
          <div className="flex flex-col gap-0.5 min-w-0">
            <span className="text-xs text-midnight font-medium">
              Net earnings (90%)
            </span>
            <span className="font-heading text-xl xl:text-2xl font-bold text-midnight tabular-nums">
              {formatPaisa(summary.net)}
            </span>
            <span className="text-xs text-midnight/75">Creator share</span>
          </div>
          <span className="w-10 h-10 rounded-input bg-midnight text-volt inline-flex items-center justify-center shrink-0">
            <Wallet size={19} strokeWidth={1.75} aria-hidden="true" />
          </span>
        </Card>
      </div>

      {/* Ledger Table */}
      <DataTable
        rows={filteredSales}
        columns={columns}
        getRowId={(row) => `${row.orderId}:${row.productId}`}
        searchValue={searchQuery}
        onSearchChange={setSearchQuery}
        searchPlaceholder="Search order ID, product, or buyer..."
        emptyTitle="No sales yet"
        emptyDescription="Your verified paid sales will appear here once buyers purchase your products."
        toolbarActions={
          <select
            aria-label="Filter by product"
            value={selectedProduct}
            onChange={(e) => setSelectedProduct(e.target.value)}
            className="w-full sm:w-auto max-w-full h-10 pl-3 pr-8 rounded-input bg-chalk border border-fog text-xs font-semibold text-midnight focus:outline-none focus:ring-2 focus:ring-iris"
          >
            <option value="ALL">All Products</option>
            {products.map((product) => (
              <option key={product.id} value={product.id}>
                {product.title}
              </option>
            ))}
          </select>
        }
        renderMobileCard={(row) => {
          const netGross = getNetGrossAmount(row);
          return (
            <article className="bg-chalk/40 border border-fog rounded-thumb p-4 flex flex-col gap-2.5">
              <div className="flex items-start justify-between gap-2">
                <span className="text-sm font-semibold text-midnight tabular-nums">
                  #{row.orderCode}
                </span>
                <span className="text-xs text-slate tabular-nums">
                  {row.paidAt ? formatDate(row.paidAt) : "—"}
                </span>
              </div>
              <div className="flex items-center gap-3 min-w-0">
                <Image
                  src={row.thumbnailSnapshot}
                  alt={row.titleSnapshot}
                  width={40}
                  height={40}
                  className="w-10 h-10 rounded-thumb object-cover border border-fog bg-chalk shrink-0"
                />
                <div className="flex flex-col min-w-0">
                  <span className="text-sm font-semibold text-midnight truncate">
                    {row.titleSnapshot}
                  </span>
                  <span className="text-xs text-slate truncate">
                    {row.buyerEmail} · Qty {row.quantity}
                  </span>
                </div>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-fog text-xs tabular-nums">
                <span className="text-slate">
                  Gross {formatPaisa(netGross)} · Fee{" "}
                  {formatPaisa(row.commissionAmount)}
                </span>
                <span className="text-sm font-bold text-midnight">
                  +{formatPaisa(row.sellerNetAmount)}
                </span>
              </div>
            </article>
          );
        }}
      />
    </div>
  );
}