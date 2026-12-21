"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Archive,
  CheckCircle2,
  Eye,
  Search,
  X,
  XCircle,
} from "lucide-react";
import {
  archiveAdminProductAction,
  moderateAdminProductAction,
  type AdminProductItem,
} from "@/actions/adminProducts";
import { DataTable, type DataTableColumn } from "@/components/dashboard/DataTable";
import { StatusBadge } from "@/components/dashboard/StatusBadge";
import { useToast } from "@/components/shared/ToastProvider";
import type { ProductStatus } from "@/constants/domain";
import { formatDate, formatFileSize, formatPaisa } from "@/lib/format";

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
  const router = useRouter();
  const { showToast } = useToast();

  const [products, setProducts] = useState<AdminProductItem[]>(initialProducts);
  const [activeTab, setActiveTab] = useState<ProductTab>("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("ALL");
  const [selectedId, setSelectedId] = useState<string | null>(
    () =>
      initialProducts.find((item) => item.status === "PENDING")?._id ??
      initialProducts[0]?._id ??
      null
  );
  const [activePreviewIdx, setActivePreviewIdx] = useState(0);
  const [showRejectBox, setShowRejectBox] = useState(false);
  const [rejectionReason, setRejectionReason] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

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
      if (activeTab !== "ALL" && item.status !== activeTab) {
        return false;
      }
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

  const previewImages = useMemo(() => {
    if (!selectedProduct) return [];
    const list = [
      selectedProduct.thumbnailUrl,
      ...(selectedProduct.previewUrls ?? []),
    ].filter(Boolean);
    return Array.from(new Set(list)).slice(0, 4);
  }, [selectedProduct]);

  function openInspect(item: AdminProductItem) {
    setSelectedId(item._id);
    setActivePreviewIdx(0);
    setShowRejectBox(false);
    setRejectionReason("");
  }

  function applyUpdatedProduct(updated: AdminProductItem) {
    setProducts((prev) =>
      prev.map((item) => (item._id === updated._id ? updated : item))
    );
    setShowRejectBox(false);
    setRejectionReason("");
    router.refresh();
  }

  async function handleModerate(action: "APPROVE" | "REJECT") {
    if (!selectedProduct || isSubmitting) return;

    if (action === "REJECT" && rejectionReason.trim().length < 5) {
      showToast({
        title: "Rejection reason required",
        description: "Please write at least 5 characters explaining why.",
        tone: "error",
      });
      return;
    }

    setIsSubmitting(true);
    const result = await moderateAdminProductAction(selectedProduct._id, {
      action,
      rejectionReason: action === "REJECT" ? rejectionReason.trim() : undefined,
    });
    setIsSubmitting(false);

    if (!result.success) {
      showToast({
        title: "Moderation failed",
        description: result.message,
        tone: "error",
      });
      return;
    }

    applyUpdatedProduct(result.data);
    showToast({
      title: action === "APPROVE" ? "Product approved" : "Product rejected",
      description: result.message,
      tone: "success",
    });
  }

  async function handleArchive() {
    if (!selectedProduct || isSubmitting) return;

    setIsSubmitting(true);
    const result = await archiveAdminProductAction(selectedProduct._id);
    setIsSubmitting(false);

    if (!result.success) {
      showToast({
        title: "Archive failed",
        description: result.message,
        tone: "error",
      });
      return;
    }

    applyUpdatedProduct(result.data);
    showToast({
      title: "Product archived",
      description: result.message,
      tone: "info",
    });
  }

  const columns: DataTableColumn<AdminProductItem>[] = [
    {
      key: "product",
      header: "Product",
      cell: (row) => (
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-11 h-11 rounded-input bg-lilac border border-fog overflow-hidden shrink-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={row.thumbnailUrl}
              alt={row.title}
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
          <button
            type="button"
            onClick={() => openInspect(row)}
            className={`h-9 px-3.5 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 transition-colors duration-micro cursor-pointer ${
              isSelected
                ? "bg-midnight text-snow"
                : "bg-snow border border-fog text-midnight hover:bg-volt hover:border-volt"
            }`}
          >
            <Eye size={14} strokeWidth={1.75} aria-hidden="true" />
            <span>Inspect</span>
          </button>
        );
      },
    },
  ];

  const activeImageUrl =
    previewImages[activePreviewIdx] ?? selectedProduct?.thumbnailUrl ?? "";

  return (
    <div className="flex flex-col gap-6">
           {/* Status Tabs + Search & Category Toolbar */}
      <section
        aria-label="Product status and category filters"
        className="bg-snow border border-fog rounded-card p-4 shadow-[0_8px_24px_-12px_rgba(11,18,32,0.08)] flex flex-col xl:flex-row xl:items-center xl:justify-between gap-3"
      >
        <div
          role="tablist"
          aria-label="Product status"
          className="flex flex-wrap items-center gap-2"
        >
          {TABS.map((tab) => {
            const isActive = activeTab === tab.value;
            return (
              <button
                key={tab.value}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveTab(tab.value)}
                className={`h-9 px-3.5 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors duration-micro cursor-pointer ${
                  isActive
                    ? "bg-midnight text-snow"
                    : "bg-chalk border border-fog text-midnight hover:bg-fog"
                }`}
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
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 w-full xl:w-auto">
          <div className="relative flex items-center flex-1 sm:w-60">
            <Search
              size={18}
              strokeWidth={1.75}
              className="text-slate absolute left-3.5 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="Search products or sellers"
              placeholder="Search product or seller..."
              className="w-full h-10 pl-10 pr-4 rounded-input bg-chalk border border-fog text-sm text-midnight placeholder:text-slate focus:outline-none focus:border-iris focus:ring-2 focus:ring-iris"
            />
          </div>

          <select
            aria-label="Filter by category"
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="h-10 pl-3.5 pr-8 rounded-input bg-chalk border border-fog text-xs font-semibold text-midnight shrink-0 focus:outline-none focus:border-iris focus:ring-2 focus:ring-iris"
          >
            <option value="ALL">All Categories</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>
      </section>

      {/* Split Layout: Table Left + Product Review Drawer Right */}
      <div className="flex flex-col xl:flex-row items-start gap-6">
        <div className="flex-1 min-w-0 w-full">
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
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={row.thumbnailUrl}
                        alt={row.title}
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

                <button
                  type="button"
                  onClick={() => openInspect(row)}
                  className="w-full min-h-[42px] rounded-full bg-midnight text-snow text-xs font-semibold cursor-pointer"
                >
                  Inspect Product
                </button>
              </article>
            )}
          />
        </div>

        {/* Product Review Drawer */}
        {selectedProduct ? (
          <aside
            aria-label="Product review drawer"
            className="w-full xl:w-[420px] shrink-0 bg-snow border border-fog rounded-card shadow-[0_12px_32px_-12px_rgba(11,18,32,0.12)] flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="p-6 border-b border-fog flex items-start justify-between gap-3">
              <div className="flex flex-col gap-1.5 min-w-0">
                <StatusBadge status={selectedProduct.status} />
                <h2 className="font-heading text-h3 text-midnight leading-snug">
                  {selectedProduct.title}
                </h2>
                <span className="text-sm text-slate">
                  by {selectedProduct.sellerName}
                </span>
              </div>

              <button
                type="button"
                aria-label="Close review drawer"
                onClick={() => setSelectedId(null)}
                className="w-9 h-9 rounded-full bg-chalk border border-fog text-midnight hover:bg-fog inline-flex items-center justify-center shrink-0 cursor-pointer"
              >
                <X size={18} strokeWidth={1.75} aria-hidden="true" />
              </button>
            </div>

            {/* Body */}
            <div className="p-6 flex flex-col gap-5">
              {/* Preview Images */}
              {activeImageUrl ? (
                <div className="flex flex-col gap-2.5">
                  <div className="w-full aspect-[16/10] rounded-card bg-lilac border border-fog overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={activeImageUrl}
                      alt={selectedProduct.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  {previewImages.length > 1 ? (
                    <div className="grid grid-cols-4 gap-2">
                      {previewImages.map((imgUrl, idx) => (
                        <button
                          key={imgUrl}
                          type="button"
                          onClick={() => setActivePreviewIdx(idx)}
                          className={`aspect-[16/10] rounded-input overflow-hidden border-2 cursor-pointer ${
                            activePreviewIdx === idx
                              ? "border-iris"
                              : "border-fog opacity-80 hover:opacity-100"
                          }`}
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={imgUrl}
                            alt={`Preview ${idx + 1}`}
                            className="w-full h-full object-cover"
                          />
                        </button>
                      ))}
                    </div>
                  ) : null}
                </div>
              ) : null}

              {/* Price & File Type/Size */}
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-chalk border border-fog rounded-input p-3.5 flex flex-col gap-1">
                  <span className="text-xs text-slate">Price</span>
                  <span className="font-heading text-h4 text-midnight tabular-nums">
                    {formatPaisa(
                      selectedProduct.discountPrice ?? selectedProduct.price
                    )}
                  </span>
                </div>
                <div className="bg-chalk border border-fog rounded-input p-3.5 flex flex-col gap-1">
                  <span className="text-xs text-slate">File Type &amp; Size</span>
                  <span className="text-xs font-semibold text-midnight tabular-nums">
                    {selectedProduct.fileType} ·{" "}
                    {formatFileSize(selectedProduct.fileSizeBytes)}
                  </span>
                </div>
              </div>

              {/* Description */}
              <div className="flex flex-col gap-1.5">
                <span className="font-heading text-eyebrow uppercase text-slate">
                  Description
                </span>
                <p className="text-sm text-midnight leading-relaxed bg-chalk border border-fog rounded-input p-3.5 max-h-40 overflow-y-auto">
                  {selectedProduct.fullDescription ||
                    selectedProduct.shortDescription}
                </p>
              </div>

              {/* Tags */}
              {selectedProduct.tags.length > 0 ? (
                <div className="flex flex-col gap-2">
                  <span className="font-heading text-eyebrow uppercase text-slate">
                    Tags
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedProduct.tags.map((tag) => (
                      <span
                        key={tag}
                        className="inline-flex items-center h-7 px-3 rounded-full bg-chalk border border-fog text-xs text-midnight"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              ) : null}

              {/* Saved Rejection Reason */}
              {selectedProduct.status === "REJECTED" &&
              selectedProduct.rejectionReason ? (
                <div className="bg-error-tint/50 border border-error/30 rounded-input p-3.5 flex flex-col gap-1">
                  <span className="text-xs font-semibold text-error">
                    Rejection Reason
                  </span>
                  <p className="text-sm text-midnight">
                    {selectedProduct.rejectionReason}
                  </p>
                </div>
              ) : null}

              {/* Inline Rejection Box */}
              {selectedProduct.status !== "ARCHIVED" && showRejectBox ? (
                <div className="bg-error-tint/40 border border-error/30 rounded-card p-4 flex flex-col gap-3">
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor="product-reject-reason"
                      className="text-xs font-semibold text-midnight"
                    >
                      Rejection Reason (required)
                    </label>
                    <button
                      type="button"
                      onClick={() => setShowRejectBox(false)}
                      className="text-xs text-slate hover:text-midnight cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                  <textarea
                    id="product-reject-reason"
                    rows={3}
                    value={rejectionReason}
                    onChange={(e) => setRejectionReason(e.target.value)}
                    placeholder="Explain why this product is rejected (min 5 chars)..."
                    className="w-full rounded-input bg-snow border border-fog p-3 text-sm text-midnight placeholder:text-slate focus:outline-none focus:border-error focus:ring-2 focus:ring-error/30"
                  />
                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={() => handleModerate("REJECT")}
                    className="h-10 px-4 rounded-full bg-error text-snow text-xs font-semibold inline-flex items-center justify-center gap-1.5 hover:opacity-90 disabled:opacity-60 cursor-pointer"
                  >
                    <XCircle size={16} strokeWidth={1.75} aria-hidden="true" />
                    <span>
                      {isSubmitting ? "Submitting..." : "Confirm Rejection"}
                    </span>
                  </button>
                </div>
              ) : null}
            </div>

            {/* Footer Actions */}
            {selectedProduct.status !== "ARCHIVED" ? (
              <div className="p-6 border-t border-fog bg-chalk/60 flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => handleModerate("APPROVE")}
                  className="flex-1 min-w-[110px] h-11 px-4 rounded-full bg-volt text-midnight hover:brightness-95 text-sm font-semibold inline-flex items-center justify-center gap-1.5 disabled:opacity-60 cursor-pointer"
                >
                  <CheckCircle2 size={17} strokeWidth={1.75} aria-hidden="true" />
                  <span>Approve</span>
                </button>
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => setShowRejectBox(true)}
                  className="flex-1 min-w-[100px] h-11 px-4 rounded-full bg-snow border border-error text-error hover:bg-error-tint text-sm font-semibold inline-flex items-center justify-center gap-1.5 disabled:opacity-60 cursor-pointer"
                >
                  <XCircle size={17} strokeWidth={1.75} aria-hidden="true" />
                  <span>Reject</span>
                </button>
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={handleArchive}
                  title="Archive product"
                  className="h-11 px-4 rounded-full bg-snow border border-fog text-midnight hover:bg-fog text-sm font-semibold inline-flex items-center justify-center gap-1.5 disabled:opacity-60 cursor-pointer"
                >
                  <Archive size={16} strokeWidth={1.75} aria-hidden="true" />
                  <span>Archive</span>
                </button>
              </div>
            ) : null}
          </aside>
        ) : null}
      </div>
    </div>
  );
}