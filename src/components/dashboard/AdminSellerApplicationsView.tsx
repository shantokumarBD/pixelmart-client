"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, ExternalLink, Search, X, XCircle } from "lucide-react";
import {
  reviewSellerApplicationAction,
  type SellerApplicantItem,
} from "@/actions/adminSellers";
import { DataTable, type DataTableColumn } from "@/components/dashboard/DataTable";
import { StatusBadge } from "@/components/dashboard/StatusBadge";
import { useToast } from "@/components/shared/ToastProvider";
import { formatDate } from "@/lib/format";

type TabStatus = "PENDING" | "APPROVED" | "REJECTED";

const TABS: { value: TabStatus; label: string }[] = [
  { value: "PENDING", label: "Pending" },
  { value: "APPROVED", label: "Approved" },
  { value: "REJECTED", label: "Rejected" },
];

interface AdminSellerApplicationsViewProps {
  initialApplications: SellerApplicantItem[];
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0] ?? ""}${parts[1][0] ?? ""}`.toUpperCase();
  }
  return (name.slice(0, 2) || "PM").toUpperCase();
}

function isSafeHttpUrl(url?: string | null): url is string {
  if (!url) return false;
  return url.startsWith("https://") || url.startsWith("http://");
}

export function AdminSellerApplicationsView({
  initialApplications,
}: AdminSellerApplicationsViewProps) {
  const router = useRouter();
  const { showToast } = useToast();

  const [applications, setApplications] =
    useState<SellerApplicantItem[]>(initialApplications);
  const [activeTab, setActiveTab] = useState<TabStatus>("PENDING");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(
    () =>
      initialApplications.find(
        (item) => item.sellerApplication?.status === "PENDING"
      )?._id ?? null
  );
  const [showRejectBox, setShowRejectBox] = useState(false);
  const [rejectionReason, setRejectionReason] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const counts = useMemo(() => {
    const map: Record<TabStatus, number> = {
      PENDING: 0,
      APPROVED: 0,
      REJECTED: 0,
    };
    for (const item of applications) {
      const status = item.sellerApplication?.status;
      if (status === "PENDING" || status === "APPROVED" || status === "REJECTED") {
        map[status] += 1;
      }
    }
    return map;
  }, [applications]);

  const filteredRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return applications.filter((item) => {
      if (item.sellerApplication?.status !== activeTab) {
        return false;
      }
      if (!q) return true;
      const store = item.sellerApplication?.storeName?.toLowerCase() ?? "";
      return (
        item.name.toLowerCase().includes(q) ||
        item.email.toLowerCase().includes(q) ||
        store.includes(q)
      );
    });
  }, [applications, activeTab, searchQuery]);

  const selectedApp = useMemo(
    () => applications.find((item) => item._id === selectedId) ?? null,
    [applications, selectedId]
  );

  function openReview(item: SellerApplicantItem) {
    setSelectedId(item._id);
    setShowRejectBox(false);
    setRejectionReason("");
  }

  async function handleReview(action: "APPROVE" | "REJECT") {
    if (!selectedApp || isSubmitting) return;

    if (action === "REJECT" && rejectionReason.trim().length < 5) {
      showToast({
        title: "Rejection reason required",
        description: "Please write at least 5 characters explaining why.",
        tone: "error",
      });
      return;
    }

    setIsSubmitting(true);
    const result = await reviewSellerApplicationAction(selectedApp._id, {
      action,
      rejectionReason: action === "REJECT" ? rejectionReason.trim() : undefined,
    });
    setIsSubmitting(false);

    if (!result.success) {
      showToast({
        title: "Action failed",
        description: result.message,
        tone: "error",
      });
      return;
    }

    setApplications((prev) =>
      prev.map((item) =>
        item._id === selectedApp._id
          ? {
              ...item,
              role: result.data.role,
              sellerApplication: result.data.sellerApplication,
            }
          : item
      )
    );

    setShowRejectBox(false);
    setRejectionReason("");
    setSelectedId(null);

    showToast({
      title: action === "APPROVE" ? "Seller approved" : "Application rejected",
      description: result.message,
      tone: "success",
    });

    router.refresh();
  }

  const columns: DataTableColumn<SellerApplicantItem>[] = [
    {
      key: "applicant",
      header: "Applicant",
      cell: (row) => (
        <div className="flex items-center gap-3 min-w-0">
          {row.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={row.image}
              alt={row.name}
              className="w-9 h-9 rounded-full object-cover border border-fog shrink-0"
            />
          ) : (
            <span className="w-9 h-9 rounded-full bg-lilac border border-fog text-midnight text-xs font-semibold inline-flex items-center justify-center shrink-0">
              {getInitials(row.name)}
            </span>
          )}
          <div className="flex flex-col min-w-0">
            <span className="text-sm font-semibold text-midnight truncate">
              {row.name}
            </span>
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
          {row.sellerApplication?.submittedAt
            ? formatDate(row.sellerApplication.submittedAt)
            : formatDate(row.createdAt)}
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      cell: (row) => (
        <StatusBadge status={row.sellerApplication?.status ?? "NONE"} />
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
            onClick={() => openReview(row)}
            className={`h-9 px-4 rounded-full text-xs font-semibold transition-colors duration-micro cursor-pointer ${
              isSelected
                ? "bg-midnight text-snow"
                : "bg-snow border border-fog text-midnight hover:bg-volt hover:border-volt"
            }`}
          >
            Review
          </button>
        );
      },
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      {/* Status Tabs + Search Toolbar */}
      <section
        aria-label="Application status filters"
        className="bg-snow border border-fog rounded-card p-4 shadow-[0_8px_24px_-12px_rgba(11,18,32,0.08)] flex flex-wrap items-center justify-between gap-4"
      >
        <div
          role="tablist"
          aria-label="Application status"
          className="inline-flex flex-wrap items-center gap-1.5 bg-chalk border border-fog rounded-full p-1"
        >
          {TABS.map((tab) => {
            const isActive = activeTab === tab.value;
            return (
              <button
                key={tab.value}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => {
                  setActiveTab(tab.value);
                  setShowRejectBox(false);
                }}
                className={`h-9 px-4 rounded-full text-xs font-semibold inline-flex items-center gap-2 transition-colors duration-micro cursor-pointer ${
                  isActive
                    ? "bg-midnight text-snow"
                    : "text-slate hover:text-midnight"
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

        <div className="relative flex items-center w-full sm:w-72">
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
            aria-label="Search applications by applicant or store"
            placeholder="Search applicant or store..."
            className="w-full h-10 pl-10 pr-4 rounded-input bg-chalk border border-fog text-sm text-midnight placeholder:text-slate focus:outline-none focus:border-iris focus:ring-2 focus:ring-iris"
          />
        </div>
      </section>

      {/* Split Layout: Table Left + Review Drawer Right */}
      <div className="flex flex-col xl:flex-row items-start gap-6">
        <div className="flex-1 min-w-0 w-full">
          <DataTable
            rows={filteredRows}
            columns={columns}
            getRowId={(row) => row._id}
            emptyTitle={`No ${activeTab.toLowerCase()} applications`}
            emptyDescription="Applications matching this status and search will appear here."
            renderMobileCard={(row) => (
              <article className="bg-chalk/40 border border-fog rounded-thumb p-4 flex flex-col gap-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="w-9 h-9 rounded-full bg-lilac border border-fog text-midnight text-xs font-semibold inline-flex items-center justify-center shrink-0">
                      {getInitials(row.name)}
                    </span>
                    <div className="min-w-0">
                      <h3 className="text-sm font-semibold text-midnight truncate">
                        {row.name}
                      </h3>
                      <p className="text-xs text-slate truncate">{row.email}</p>
                    </div>
                  </div>
                  <StatusBadge status={row.sellerApplication?.status ?? "NONE"} />
                </div>

                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-midnight">
                    {row.sellerApplication?.storeName ?? "—"}
                  </span>
                  <span className="text-slate tabular-nums">
                    {row.sellerApplication?.submittedAt
                      ? formatDate(row.sellerApplication.submittedAt)
                      : formatDate(row.createdAt)}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => openReview(row)}
                  className="w-full min-h-[42px] rounded-full bg-midnight text-snow text-xs font-semibold cursor-pointer"
                >
                  Review Application
                </button>
              </article>
            )}
          />
        </div>

        {/* Review Drawer */}
        {selectedApp ? (
          <aside
            aria-label="Application review drawer"
            className="w-full xl:w-[420px] shrink-0 bg-snow border border-fog rounded-card shadow-[0_12px_32px_-12px_rgba(11,18,32,0.12)] flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="p-6 border-b border-fog flex items-start justify-between gap-3">
              <div className="flex items-start gap-3.5 min-w-0">
                <span className="w-12 h-12 rounded-full bg-lilac border border-fog text-midnight text-sm font-semibold inline-flex items-center justify-center shrink-0">
                  {getInitials(selectedApp.name)}
                </span>
                <div className="flex flex-col gap-1 min-w-0">
                  <StatusBadge status={selectedApp.sellerApplication.status} />
                  <h2 className="font-heading text-h3 text-midnight leading-snug">
                    {selectedApp.name}
                  </h2>
                  <span className="text-sm text-slate truncate">
                    {selectedApp.email}
                  </span>
                </div>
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
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-chalk border border-fog rounded-input p-3.5 flex flex-col gap-1">
                  <span className="text-xs text-slate">Store Name</span>
                  <span className="text-sm font-semibold text-midnight">
                    {selectedApp.sellerApplication.storeName ?? "—"}
                  </span>
                </div>
                <div className="bg-chalk border border-fog rounded-input p-3.5 flex flex-col gap-1">
                  <span className="text-xs text-slate">Submitted Date</span>
                  <span className="text-sm font-semibold text-midnight tabular-nums">
                    {selectedApp.sellerApplication.submittedAt
                      ? formatDate(selectedApp.sellerApplication.submittedAt)
                      : formatDate(selectedApp.createdAt)}
                  </span>
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <span className="font-heading text-eyebrow uppercase text-slate">
                  Store Description
                </span>
                <p className="text-sm text-midnight leading-relaxed bg-chalk border border-fog rounded-input p-3.5">
                  {selectedApp.sellerApplication.storeDescription ??
                    "No description provided."}
                </p>
              </div>

              {isSafeHttpUrl(selectedApp.sellerApplication.portfolioUrl) ? (
                <div className="flex flex-col gap-1.5">
                  <span className="font-heading text-eyebrow uppercase text-slate">
                    Portfolio Link
                  </span>
                  <a
                    href={selectedApp.sellerApplication.portfolioUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="h-11 px-3.5 rounded-input bg-chalk border border-fog hover:border-iris text-sm font-semibold text-iris flex items-center justify-between gap-2 transition-colors duration-micro"
                  >
                    <span className="truncate">
                      {selectedApp.sellerApplication.portfolioUrl}
                    </span>
                    <ExternalLink size={16} strokeWidth={1.75} className="shrink-0" aria-hidden="true" />
                  </a>
                </div>
              ) : null}

              {selectedApp.sellerApplication.status === "REJECTED" &&
              selectedApp.sellerApplication.rejectionReason ? (
                <div className="bg-error-tint/50 border border-error/30 rounded-input p-3.5 flex flex-col gap-1">
                  <span className="text-xs font-semibold text-error">
                    Rejection Reason
                  </span>
                  <p className="text-sm text-midnight">
                    {selectedApp.sellerApplication.rejectionReason}
                  </p>
                </div>
              ) : null}

              {selectedApp.sellerApplication.status === "PENDING" && showRejectBox ? (
                <div className="bg-error-tint/40 border border-error/30 rounded-card p-4 flex flex-col gap-3">
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor="reject-reason-input"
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
                    id="reject-reason-input"
                    rows={3}
                    value={rejectionReason}
                    onChange={(e) => setRejectionReason(e.target.value)}
                    placeholder="Explain why this application is rejected (min 5 chars)..."
                    className="w-full rounded-input bg-snow border border-fog p-3 text-sm text-midnight placeholder:text-slate focus:outline-none focus:border-error focus:ring-2 focus:ring-error/30"
                  />
                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={() => handleReview("REJECT")}
                    className="h-10 px-4 rounded-full bg-error text-snow text-xs font-semibold inline-flex items-center justify-center gap-1.5 hover:opacity-90 disabled:opacity-60 cursor-pointer"
                  >
                    <XCircle size={16} strokeWidth={1.75} aria-hidden="true" />
                    <span>{isSubmitting ? "Submitting..." : "Confirm Rejection"}</span>
                  </button>
                </div>
              ) : null}
            </div>

            {/* Footer Actions for Pending Applications */}
            {selectedApp.sellerApplication.status === "PENDING" ? (
              <div className="p-6 border-t border-fog bg-chalk/60 flex items-center gap-3">
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => handleReview("APPROVE")}
                  className="flex-1 h-11 px-5 rounded-full bg-volt text-midnight hover:brightness-95 text-sm font-semibold inline-flex items-center justify-center gap-2 transition-all duration-micro disabled:opacity-60 cursor-pointer"
                >
                  <CheckCircle2 size={18} strokeWidth={1.75} aria-hidden="true" />
                  <span>{isSubmitting ? "Processing..." : "Approve"}</span>
                </button>
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => setShowRejectBox(true)}
                  className="flex-1 h-11 px-5 rounded-full bg-snow border border-error text-error hover:bg-error-tint text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors duration-micro disabled:opacity-60 cursor-pointer"
                >
                  <XCircle size={18} strokeWidth={1.75} aria-hidden="true" />
                  <span>Reject</span>
                </button>
              </div>
            ) : null}
          </aside>
        ) : null}
      </div>
    </div>
  );
}