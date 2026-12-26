"use client";

import { useMemo, useState } from "react";
import { Eye, Search } from "lucide-react";
import {
  archiveAdminProductAction,
  deleteAdminProductAction,
  moderateAdminProductAction,
  type AdminProductItem,
} from "@/actions/adminProducts";
import { DataTable, type DataTableColumn } from "@/components/dashboard/DataTable";
import { StatusBadge } from "@/components/dashboard/StatusBadge";
import { useToast } from "@/components/shared/ToastProvider";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type { ProductStatus } from "@/constants/domain";
import { useAsyncAction } from "@/hooks/useAsyncAction";
import { formatDate, formatPaisa } from "@/lib/format";
import { AdminProductReviewDrawer } from "./admin-products/AdminProductReviewDrawer";
import Image from "next/image";

type ProductTab = "ALL" | ProductStatus;

const TABS: { value: ProductTab; label: string }[] = [
  { value: "ALL", label: "All" },
  { value: "PENDING", label: "Pending" },
  { value: "APPROVED", label: "Approved" },
  { value: "REJECTED", label: "Rejected" },
  { value: "ARCHIVED", label: "Archived" },
];

interface AdminProductsViewProps {
  initialProducts: AdminProductItem[];
}

export function AdminProductsView({
  initialProducts,
}: AdminProductsViewProps) {
  const { showToast } = useToast();
  const { isSubmitting, runAction } = useAsyncAction();

  const [overrides, setOverrides] = useState<
    Record<string, AdminProductItem | "DELETED">
  >({});
  const [activeTab, setActiveTab] = useState<ProductTab>("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("ALL");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const products = useMemo(
    () =>
      initialProducts.flatMap((item) => {
        const patch = overrides[item._id];
        if (patch === "DELETED") return [];
        return [patch ?? item];
      }),
    [initialProducts, overrides]
  );

  const categories = useMemo(() => {
    const names = new Set<string>();
    for (const item of products) {
      if (item.categoryName) names.add(item.categoryName);
    }
    return Array.from(names).sort();
  }, [products]);

  const counts = useMemo(() => {
    const map: Record<ProductTab, number> = {
      ALL: products.length,
      PENDING: 0,
      APPROVED: 0,
      REJECTED: 0,
      ARCHIVED: 0,
    };
    for (const item of products) {
      map[item.status] += 1;
    }
    return map;
  }, [products]);

  const filteredRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((item) => {
      if (activeTab !== "ALL" && item.status !== activeTab) return false;
      if (selectedCategory !== "ALL" && item.categoryName !== selectedCategory) {
        return false;
      }
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.sellerName.toLowerCase().includes(q) ||
        item.categoryName.toLowerCase().includes(q)
      );
    });
  }, [products, activeTab, selectedCategory, searchQuery]);

  const selectedProduct = useMemo(
    () => products.find((item) => item._id === selectedId) ?? null,
    [products, selectedId]
  );

  function applyUpdatedProduct(updated: AdminProductItem) {
    setOverrides((prev) => ({
      ...prev,
      [updated._id]: updated,
    }));
    setSelectedId(null);
  }

  async function handleModerate(
    action: "APPROVE" | "REJECT",
    reason?: string
  ): Promise<boolean> {
    if (!selectedProduct) return false;

    if (action === "REJECT" && (reason?.trim().length ?? 0) < 5) {
      showToast({
        title: "Rejection reason required",
        description: "Please write at least 5 characters explaining why.",
        tone: "error",
      });
      return false;
    }

    return runAction(
      () =>
        moderateAdminProductAction(selectedProduct._id, {
          action,
          rejectionReason: action === "REJECT" ? reason?.trim() : undefined,
        }),
      {
        successTitle:
          action === "APPROVE" ? "Product approved" : "Product rejected",
        errorTitle: "Moderation failed",
        onSuccess: applyUpdatedProduct,
      }
    );
  }

  async function handleArchive(): Promise<boolean> {
    if (!selectedProduct) return false;

    return runAction(() => archiveAdminProductAction(selectedProduct._id), {
      successTitle: "Product archived",
      errorTitle: "Archive failed",
      tone: "info",
      onSuccess: applyUpdatedProduct,
    });
  }

  async function handleDelete(): Promise<boolean> {
    const target = selectedProduct;
    if (!target) return false;

    return runAction(() => deleteAdminProductAction(target._id), {
      successTitle: "Catalog updated",
      errorTitle: "Delete failed",
      tone: "info",
      onSuccess: (res) => {
        setOverrides((prev) => ({
          ...prev,
          [res.productId]:
            res.action === "DELETED"
              ? "DELETED"
              : { ...target, status: "ARCHIVED" },
        }));
        setSelectedId(null);
      },
    });
  }

  const columns: DataTableColumn<AdminProductItem>[] = [
    {
      key: "product",
      header: "Product",
      cell: (row) => (
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-11 h-11 rounded-input bg-lilac border border-fog overflow-hidden shrink-0">
            <Image
              src={row.thumbnailUrl}
              alt={row.title}
              width={44}
              height={44}
              className="w-full h-full object-cover"
            />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-midnight truncate max-w-[200px]">
              {row.title}
            </p>
            <p className="text-xs text-slate truncate">{row.sellerName}</p>
          </div>
        </div>
      ),
    },
    {
      key: "category",
      header: "Category",
      cell: (row) => (
        <span className="inline-flex items-center h-6 px-2.5 rounded-full bg-lilac text-xs font-semibold text-midnight">
          {row.categoryName}
        </span>
      ),
    },
    {
      key: "price",
      header: "Price",
      align: "right",
      cell: (row) => (
        <span className="text-sm font-bold text-midnight tabular-nums">
          {formatPaisa(row.discountPrice ?? row.price)}
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      cell: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: "createdAt",
      header: "Submitted",
      cell: (row) => (
        <span className="text-xs text-slate tabular-nums">
          {formatDate(row.createdAt)}
        </span>
      ),
    },
    {
      key: "action",
      header: "Action",
      align: "right",
      cell: (row) => {
        const isSelected = selectedId === row._id;
        return (
          <Button
            type="button"
            variant={isSelected ? "secondary" : "outline"}
            size="sm"
            onClick={() => setSelectedId(row._id)}
            className={!isSelected ? "hover:bg-volt hover:border-volt" : ""}
          >
            <Eye size={14} strokeWidth={1.75} aria-hidden="true" />
            <span>Inspect</span>
          </Button>
        );
      },
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <Card className="p-4 gap-3 flex-col xl:flex-row xl:items-center xl:justify-between shadow-[0_8px_24px_-12px_rgba(11,18,32,0.08)]">
        <div
          role="tablist"
          aria-label="Product status"
          className="flex flex-wrap items-center gap-2"
        >
          {TABS.map((tab) => {
            const isActive = activeTab === tab.value;
            return (
              <Button
                key={tab.value}
                type="button"
                role="tab"
                aria-selected={isActive}
                variant={isActive ? "secondary" : "outline"}
                size="sm"
                onClick={() => setActiveTab(tab.value)}
                className={isActive ? "" : "bg-chalk hover:bg-fog"}
              >
                <span>{tab.label}</span>
                <span
                  className={`px-2 py-0.5 rounded-full text-[11px] tabular-nums ${
                    isActive
                      ? "bg-volt text-midnight"
                      : "bg-snow border border-fog text-midnight"
                  }`}
                >
                  {counts[tab.value]}
                </span>
              </Button>
            );
          })}
        </div>

        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 w-full xl:w-auto">
          <div className="relative flex items-center w-full sm:w-60">
            <Search
              size={18}
              strokeWidth={1.75}
              className="text-slate absolute left-3.5 pointer-events-none"
              aria-hidden="true"
            />
            <Input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="Search products or sellers"
              placeholder="Search product or seller..."
              className="h-10 pl-10 bg-chalk"
            />
          </div>

          <select
            aria-label="Filter by category"
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="w-full sm:w-auto max-w-full h-10 pl-3.5 pr-8 rounded-input bg-chalk border border-fog text-xs font-semibold text-midnight shrink-0 focus:outline-none focus:border-iris focus:ring-2 focus:ring-iris"
          >
            <option value="ALL">All Categories</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>
      </Card>

      <DataTable
        rows={filteredRows}
        columns={columns}
        getRowId={(row) => row._id}
        emptyTitle="No products found"
        emptyDescription="No products match the selected status, category, or search term."
        renderMobileCard={(row) => (
          <article className="bg-chalk/40 border border-fog rounded-thumb p-4 flex flex-col gap-3">
            <div className="flex items-start justify-between gap-2.5">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-12 h-12 rounded-input bg-lilac border border-fog overflow-hidden shrink-0">
                  <Image
                    src={row.thumbnailUrl}
                    alt={row.title}
                    width={48}
                    height={48}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm font-semibold text-midnight truncate">
                    {row.title}
                  </h3>
                  <p className="text-xs text-slate truncate">{row.sellerName}</p>
                </div>
              </div>
              <StatusBadge status={row.status} />
            </div>

            <div className="flex items-center justify-between gap-2 pt-2 border-t border-fog text-xs">
              <span className="inline-flex items-center h-6 px-2.5 rounded-full bg-lilac font-semibold text-midnight">
                {row.categoryName}
              </span>
              <span className="font-bold text-midnight tabular-nums">
                {formatPaisa(row.discountPrice ?? row.price)}
              </span>
            </div>

            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => setSelectedId(row._id)}
              className="w-full"
            >
              Inspect Product
            </Button>
          </article>
        )}
      />

      {selectedProduct ? (
        <AdminProductReviewDrawer
          key={selectedProduct._id}
          product={selectedProduct}
          isSubmitting={isSubmitting}
          onClose={() => setSelectedId(null)}
          onApprove={() => handleModerate("APPROVE")}
          onReject={(reason: string) => handleModerate("REJECT", reason)}
          onArchive={handleArchive}
          onDelete={handleDelete}
        />
      ) : null}
    </div>
  );
}