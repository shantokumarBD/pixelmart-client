"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import {
  reviewSellerVerificationAction,
  type SellerVerificationItem,
} from "@/actions/adminSellers";
import { SellerVerificationReviewModal } from "@/components/dashboard/admin-sellers/SellerVerificationReviewModal";
import { DataTable, type DataTableColumn } from "@/components/dashboard/DataTable";
import { getUserInitials } from "@/components/dashboard/ManageUserModal";
import { StatusBadge } from "@/components/dashboard/StatusBadge";
import { VerifiedSellerBadge } from "@/components/shared/VerifiedSellerBadge";
import { useToast } from "@/components/shared/ToastProvider";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useAsyncAction } from "@/hooks/useAsyncAction";
import { formatDate } from "@/lib/format";

type TabStatus = "PENDING" | "APPROVED" | "REJECTED";

const TABS: { value: TabStatus; label: string }[] = [
  { value: "PENDING", label: "Pending" },
  { value: "APPROVED", label: "Approved" },
  { value: "REJECTED", label: "Rejected" },
];

interface AdminVerificationQueueProps {
  initialVerifications: SellerVerificationItem[];
}

export function AdminVerificationQueue({
  initialVerifications,
}: AdminVerificationQueueProps) {
  const { showToast } = useToast();
  const { isSubmitting, runAction } = useAsyncAction();

  const [items, setItems] =
    useState<SellerVerificationItem[]>(initialVerifications);
  const [activeTab, setActiveTab] = useState<TabStatus>("PENDING");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const counts = useMemo(() => {
    const map: Record<TabStatus, number> = {
      PENDING: 0,
      APPROVED: 0,
      REJECTED: 0,
    };
    for (const item of items) {
      const status = item.sellerVerification?.status;
      if (status === "PENDING" || status === "APPROVED" || status === "REJECTED") {
        map[status] += 1;
      }
    }
    return map;
  }, [items]);

  const filteredRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      if (item.sellerVerification?.status !== activeTab) return false;
      if (!q) return true;
      const store = item.sellerApplication?.storeName?.toLowerCase() ?? "";
      return (
        item.name.toLowerCase().includes(q) ||
        item.email.toLowerCase().includes(q) ||
        store.includes(q)
      );
    });
  }, [items, activeTab, searchQuery]);

  const selectedSeller = useMemo(
    () => items.find((item) => item._id === selectedId) ?? null,
    [items, selectedId]
  );

  async function handleReview(
    action: "APPROVE" | "REJECT",
    reason?: string
  ): Promise<boolean> {
    if (!selectedSeller) return false;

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
        reviewSellerVerificationAction(selectedSeller._id, {
          action,
          rejectionReason: action === "REJECT" ? reason?.trim() : undefined,
        }),
      {
        successTitle:
          action === "APPROVE"
            ? "Seller verified"
            : "Verification rejected",
        errorTitle: "Action failed",
        onSuccess: (updated) => {
          setItems((prev) =>
            prev.map((item) =>
              item._id === selectedSeller._id
                ? {
                    ...item,
                    sellerVerification: updated.sellerVerification,
                  }
                : item
            )
          );
          setSelectedId(null);
        },
      }
    );
  }

  const columns: DataTableColumn<SellerVerificationItem>[] = [
    {
      key: "seller",
      header: "Seller",
      cell: (row) => (
        <div className="flex items-center gap-3 min-w-0">
          {row.image ? (
            <Image
              src={row.image}
              alt={row.name}
              width={36}
              height={36}
              className="w-9 h-9 rounded-full object-cover border border-fog shrink-0"
            />
          ) : (
            <span className="w-9 h-9 rounded-full bg-lilac border border-fog text-midnight text-xs font-semibold inline-flex items-center justify-center shrink-0">
              {getUserInitials(row.name)}
            </span>
          )}
          <div className="flex flex-col min-w-0">
            <div className="flex items-center gap-2 min-w-0">
              <span className="text-sm font-semibold text-midnight truncate">
                {row.name}
              </span>
              {row.sellerVerification?.status === "APPROVED" ? (
                <VerifiedSellerBadge variant="light" compact />
              ) : null}
            </div>
            <span className="text-xs text-slate truncate">{row.email}</span>
          </div>
        </div>
      ),
    },
    {
      key: "storeName",
      header: "Store Name",
      cell: (row) => (
        <span className="text-sm font-semibold text-midnight">
          {row.sellerApplication?.storeName ?? "—"}
        </span>
      ),
    },
    {
      key: "submittedAt",
      header: "Submitted",
      cell: (row) => (
        <span className="text-sm text-slate tabular-nums">
          {row.sellerVerification?.submittedAt
            ? formatDate(row.sellerVerification.submittedAt)
            : formatDate(row.createdAt)}
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      cell: (row) => (
        <StatusBadge status={row.sellerVerification?.status ?? "NONE"} />
      ),
    },
    {
      key: "action",
      header: "Action",
      align: "right",
      cell: (row) => (
        <Button
          type="button"
          variant={selectedId === row._id ? "secondary" : "outline"}
          size="sm"
          onClick={() => setSelectedId(row._id)}
          className={
            selectedId !== row._id ? "hover:bg-volt hover:border-volt" : ""
          }
        >
          Inspect
        </Button>
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <Card className="p-4 gap-4 flex-col lg:flex-row lg:items-center lg:justify-between shadow-[0_8px_24px_-12px_rgba(11,18,32,0.08)]">
        <div
          role="tablist"
          aria-label="Verification status"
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

        <div className="relative flex items-center w-full lg:w-72">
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
            aria-label="Search verification requests"
            placeholder="Search seller or store..."
            className="h-10 pl-10 bg-chalk"
          />
        </div>
      </Card>

      <DataTable
        rows={filteredRows}
        columns={columns}
        getRowId={(row) => row._id}
        emptyTitle={`No ${activeTab.toLowerCase()} verifications`}
        emptyDescription="Seller verification requests matching this status will appear here."
        renderMobileCard={(row) => (
          <article className="bg-chalk/40 border border-fog rounded-thumb p-4 flex flex-col gap-3">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-9 h-9 rounded-full bg-lilac border border-fog text-midnight text-xs font-semibold inline-flex items-center justify-center shrink-0">
                  {getUserInitials(row.name)}
                </span>
                <div className="min-w-0">
                  <h3 className="text-sm font-semibold text-midnight truncate">
                    {row.name}
                  </h3>
                  <p className="text-xs text-slate truncate">{row.email}</p>
                </div>
              </div>
              <StatusBadge status={row.sellerVerification?.status ?? "NONE"} />
            </div>

            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-midnight">
                {row.sellerApplication?.storeName ?? "—"}
              </span>
              <span className="text-slate tabular-nums">
                {row.sellerVerification?.submittedAt
                  ? formatDate(row.sellerVerification.submittedAt)
                  : formatDate(row.createdAt)}
              </span>
            </div>

            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => setSelectedId(row._id)}
              className="w-full"
            >
              Inspect Proof
            </Button>
          </article>
        )}
      />

      {selectedSeller ? (
        <SellerVerificationReviewModal
          key={selectedSeller._id}
          seller={selectedSeller}
          isSubmitting={isSubmitting}
          onClose={() => setSelectedId(null)}
          onApprove={() => handleReview("APPROVE")}
          onReject={(reason) => handleReview("REJECT", reason)}
        />
      ) : null}
    </div>
  );
}