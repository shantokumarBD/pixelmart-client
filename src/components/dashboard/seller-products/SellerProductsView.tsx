"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AlertCircle, Pencil, Plus, Search, Star } from "lucide-react";
import {
  archiveSellerProductAction,
  deleteSellerProductAction,
  updateSellerProductAction,
  updateSellerProductReleaseAction,
  type SellerProductItem,
  type UpdateSellerProductInput,
} from "@/actions/sellerProducts";
import { DataTable, type DataTableColumn } from "@/components/dashboard/DataTable";
import { SellerProductEditModal } from "@/components/dashboard/seller-products/SellerProductEditModal";
import { SellerProductManageModal } from "@/components/dashboard/seller-products/SellerProductManageModal";
import { StatusBadge } from "@/components/dashboard/StatusBadge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ROUTES, type ProductStatus } from "@/constants/domain";
import { useAsyncAction } from "@/hooks/useAsyncAction";
import type { CategoryItem } from "@/lib/api/catalog";
import { formatDate, formatFileSize, formatPaisa } from "@/lib/format";

type ProductTab = "ALL" | ProductStatus;

const TABS: { value: ProductTab; label: string }[] = [
  { value: "ALL", label: "All" },
  { value: "PENDING", label: "Pending" },
  { value: "APPROVED", label: "Approved" },
  { value: "REJECTED", label: "Rejected" },
  { value: "ARCHIVED", label: "Archived" },
];

interface SellerProductsViewProps {
  initialProducts: SellerProductItem[];
  categories: CategoryItem[];
}

export function SellerProductsView({
  initialProducts,
  categories,
}: SellerProductsViewProps) {
  const { isSubmitting, runAction } = useAsyncAction();

  const [overrides, setOverrides] = useState<
    Record<string, SellerProductItem | "DELETED">
  >({});
  const [activeTab, setActiveTab] = useState<ProductTab>("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("ALL");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);

  const products = useMemo(
    () =>
      initialProducts.flatMap((item) => {
        const patch = overrides[item._id];
        if (patch === "DELETED") return [];
        return [patch ?? item];
      }),
    [initialProducts, overrides]
  );

  const categoryNames = useMemo(() => {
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

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((item) => {
      if (activeTab !== "ALL" && item.status !== activeTab) return false;
      if (selectedCategory !== "ALL" && item.categoryName !== selectedCategory) {
        return false;
      }
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.categoryName.toLowerCase().includes(q)
      );
    });
  }, [products, activeTab, selectedCategory, searchQuery]);

  const selectedProduct = useMemo(
    () => products.find((item) => item._id === selectedId) ?? null,
    [products, selectedId]
  );

  const editingProduct = useMemo(
    () => products.find((item) => item._id === editingId) ?? null,
    [products, editingId]
  );

  async function handleArchive(): Promise<boolean> {
    if (!selectedProduct) return false;

    return runAction(() => archiveSellerProductAction(selectedProduct._id), {
      successTitle: "Product archived",
      errorTitle: "Could not archive",
      tone: "info",
      onSuccess: (updated) => {
        setOverrides((prev) => ({
          ...prev,
          [updated._id]: updated,
        }));
        setSelectedId(null);
      },
    });
  }

  async function handleDelete(): Promise<boolean> {
    const targetProduct = selectedProduct;
    if (!targetProduct) return false;

    return runAction(() => deleteSellerProductAction(targetProduct._id), {
      successTitle: "Catalog updated",
      errorTitle: "Could not remove product",
      tone: "info",
      onSuccess: (res) => {
        setOverrides((prev) => ({
          ...prev,
          [res.productId]:
            res.action === "DELETED"
              ? "DELETED"
              : { ...targetProduct, status: "ARCHIVED" },
        }));
        setSelectedId(null);
      },
    });
  }

  async function handleReleaseUpdate(input: {
    version: string;
    updateNote: string;
  }): Promise<boolean> {
    if (!selectedProduct) return false;

    return runAction(
      () => updateSellerProductReleaseAction(selectedProduct._id, input),
      {
        successTitle: "Release update published",
        errorTitle: "Could not publish update",
        tone: "success",
        onSuccess: (updated) => {
          setOverrides((prev) => ({
            ...prev,
            [updated._id]: updated,
          }));
          setSelectedId(null);
        },
      }
    );
  }

  async function handleEditSave(
    input: UpdateSellerProductInput
  ): Promise<boolean> {
    if (!editingProduct) return false;

    return runAction(
      () => updateSellerProductAction(editingProduct._id, input),
      {
        successTitle: "Product updated",
        errorTitle: "Update failed",
        tone: "success",
        onSuccess: (updated) => {
          setOverrides((prev) => ({
            ...prev,
            [updated._id]: updated,
          }));
          setEditingId(null);
        },
      }
    );
  }

  const columns: DataTableColumn<SellerProductItem>[] = [
    {
      key: "product",
      header: "Product",
      cell: (row) => (
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-11 h-11 rounded-thumb bg-lilac border border-fog overflow-hidden shrink-0">
            <Image
              src={row.thumbnailUrl}
              alt={row.title}
              width={44}
              height={44}
              className="w-full h-full object-cover"
            />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-midnight truncate max-w-[220px]">
              {row.title}
            </p>
            <p className="text-xs text-slate truncate">
              {row.fileType} · {formatFileSize(row.fileSizeBytes)} · v
              {row.version ?? "1.0.0"}
            </p>
            {row.status === "REJECTED" && row.rejectionReason ? (
              <p
                title={row.rejectionReason}
                className="mt-0.5 text-xs text-error truncate max-w-[240px]"
              >
                Reason: {row.rejectionReason}
              </p>
            ) : null}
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
        <div className="flex flex-col items-end tabular-nums">
          <span className="text-sm font-bold text-midnight">
            {formatPaisa(row.discountPrice ?? row.price)}
          </span>
          {row.discountPrice ? (
            <span className="text-[11px] text-slate line-through">
              {formatPaisa(row.price)}
            </span>
          ) : null}
        </div>
      ),
    },
    {
      key: "sales",
      header: "Sales",
      align: "right",
      cell: (row) => (
        <span className="text-sm font-semibold text-midnight tabular-nums">
          {row.totalSales}
        </span>
      ),
    },
    {
      key: "rating",
      header: "Rating",
      cell: (row) =>
        row.reviewCount > 0 ? (
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-midnight tabular-nums">
            <Star
              size={14}
              className="text-amber fill-amber"
              aria-hidden="true"
            />
            {row.averageRating.toFixed(1)} ({row.reviewCount})
          </span>
        ) : (
          <span className="text-xs text-slate">—</span>
        ),
    },
    {
      key: "status",
      header: "Status",
      cell: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: "createdAt",
      header: "Created",
      cell: (row) => (
        <span className="text-xs text-slate tabular-nums">
          {formatDate(row.createdAt)}
        </span>
      ),
    },
    {
      key: "action",
      header: "Actions",
      align: "right",
      cell: (row) => (
        <div className="inline-flex items-center gap-1.5">
          {row.status !== "ARCHIVED" ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setEditingId(row._id)}
              className="hover:bg-chalk"
            >
              <Pencil size={13} strokeWidth={1.75} aria-hidden="true" />
              <span>Edit</span>
            </Button>
          ) : null}
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setSelectedId(row._id)}
            className="hover:bg-volt hover:border-volt"
          >
            Manage
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      {/* Header + Add Product CTA */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h2 className="font-heading text-h2 text-midnight">
            Product catalog
          </h2>
          <p className="text-sm text-slate">
            Manage your digital assets, monitor admin approval status, and
            update listings.
          </p>
        </div>
        <Link
          href={ROUTES.sellerAddProduct}
          className={buttonVariants({ variant: "default" })}
        >
          <Plus size={17} strokeWidth={2} aria-hidden="true" />
          <span>Add product</span>
        </Link>
      </div>

      {/* Filter Card */}
      <Card className="p-4 gap-4 shadow-[0_8px_24px_-12px_rgba(11,18,32,0.08)]">
        <div
          role="tablist"
          aria-label="Product status filter"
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
                variant={isActive ? "default" : "outline"}
                size="sm"
                onClick={() => setActiveTab(tab.value)}
              >
                <span>{tab.label}</span>
                <span
                  className={`px-2 py-0.5 rounded-full text-[11px] tabular-nums ${
                    isActive
                      ? "bg-midnight/15 text-midnight"
                      : "bg-chalk text-midnight"
                  }`}
                >
                  {counts[tab.value]}
                </span>
              </Button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-fog">
          <div className="flex flex-wrap items-center gap-2.5 flex-1 min-w-0 w-full sm:w-auto">
            <div className="relative flex items-center w-full sm:w-72">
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
                aria-label="Search my products"
                placeholder="Search by product name..."
                className="h-10 pl-10 bg-chalk"
              />
            </div>

            <select
              aria-label="Filter by category"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full sm:w-auto max-w-full h-10 pl-3.5 pr-8 rounded-input bg-chalk border border-fog text-xs font-semibold text-midnight focus:outline-none focus:border-iris focus:ring-2 focus:ring-iris"
            >
              <option value="ALL">All Categories</option>
              {categoryNames.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <span className="text-xs font-medium text-slate tabular-nums">
            Showing {filteredProducts.length} of {products.length} products
          </span>
        </div>
      </Card>

      {/* Catalog Table */}
      <DataTable
        rows={filteredProducts}
        columns={columns}
        getRowId={(row) => row._id}
        emptyTitle="No products yet"
        emptyDescription="Upload your first digital product to start selling on PixelMart."
        renderMobileCard={(row) => (
          <article
            className={`border rounded-thumb p-4 flex flex-col gap-3 ${
              row.status === "REJECTED"
                ? "bg-error-tint/25 border-error/35"
                : "bg-chalk/40 border-fog"
            }`}
          >
            <div className="flex items-start justify-between gap-2.5">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-12 h-12 rounded-thumb bg-lilac border border-fog overflow-hidden shrink-0">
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
                  <p className="text-xs text-slate">
                    {row.categoryName} · v{row.version ?? "1.0.0"}
                  </p>
                </div>
              </div>
              <StatusBadge status={row.status} />
            </div>

            {row.status === "REJECTED" && row.rejectionReason ? (
              <div className="bg-error-tint/60 border border-error/25 rounded-input p-2.5 flex items-start gap-2 text-xs text-midnight">
                <AlertCircle
                  size={15}
                  strokeWidth={1.75}
                  className="text-error shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <span>{row.rejectionReason}</span>
              </div>
            ) : null}

            <div className="flex items-center justify-between gap-2 pt-2 border-t border-fog text-xs">
              <span className="font-bold text-midnight tabular-nums">
                {formatPaisa(row.discountPrice ?? row.price)}
              </span>
              <span className="text-slate tabular-nums">
                {row.totalSales} sales · {formatDate(row.createdAt)}
              </span>
            </div>

            <div className="flex items-center gap-2">
              {row.status !== "ARCHIVED" ? (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setEditingId(row._id)}
                  className="flex-1"
                >
                  Edit
                </Button>
              ) : null}
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => setSelectedId(row._id)}
                className="flex-1"
              >
                Manage Product
              </Button>
            </div>
          </article>
        )}
      />

      {selectedProduct ? (
        <SellerProductManageModal
          key={selectedProduct._id}
          product={selectedProduct}
          isSubmitting={isSubmitting}
          onClose={() => setSelectedId(null)}
          onArchive={handleArchive}
          onDelete={handleDelete}
          onReleaseUpdate={handleReleaseUpdate}
        />
      ) : null}

      {editingProduct ? (
        <SellerProductEditModal
          key={editingProduct._id}
          product={editingProduct}
          categories={categories}
          isSubmitting={isSubmitting}
          onClose={() => setEditingId(null)}
          onSave={handleEditSave}
        />
      ) : null}
    </div>
  );
}