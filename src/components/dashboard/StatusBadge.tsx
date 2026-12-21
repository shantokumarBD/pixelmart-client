const STATUS_STYLES: Record<
  string,
  { label: string; badgeClass: string; dotClass: string }
> = {
  PENDING: {
    label: "Pending",
    badgeClass: "bg-warning-tint text-midnight",
    dotClass: "bg-warning",
  },
  APPROVED: {
    label: "Approved",
    badgeClass: "bg-info-tint text-midnight",
    dotClass: "bg-info",
  },
  REJECTED: {
    label: "Rejected",
    badgeClass: "bg-error-tint text-midnight",
    dotClass: "bg-error",
  },
  ARCHIVED: {
    label: "Archived",
    badgeClass: "bg-snow border border-fog text-midnight",
    dotClass: "bg-slate",
  },
  PAID: {
    label: "Paid",
    badgeClass: "bg-success-tint text-midnight",
    dotClass: "bg-success",
  },
  COMPLETED: {
    label: "Completed",
    badgeClass: "bg-success-tint text-midnight",
    dotClass: "bg-success",
  },
  ACTIVE: {
    label: "Active",
    badgeClass: "bg-success-tint text-midnight",
    dotClass: "bg-success",
  },
  FAILED: {
    label: "Failed",
    badgeClass: "bg-error-tint text-midnight",
    dotClass: "bg-error",
  },
  CANCELLED: {
    label: "Cancelled",
    badgeClass: "bg-snow border border-fog text-slate",
    dotClass: "bg-slate",
  },
  BLOCKED: {
    label: "Blocked",
    badgeClass: "bg-midnight text-snow",
    dotClass: "bg-error",
  },
};

interface StatusBadgeProps {
  status: string;
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const key = status.toUpperCase();
  const config = STATUS_STYLES[key] ?? {
    label: status,
    badgeClass: "bg-chalk border border-fog text-midnight",
    dotClass: "bg-slate",
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 h-7 px-3 rounded-full text-xs font-semibold shrink-0 ${config.badgeClass}`}
    >
      <span
        className={`w-1.5 h-1.5 rounded-full shrink-0 ${config.dotClass}`}
        aria-hidden="true"
      />
      <span>{config.label}</span>
    </span>
  );
}