"use client";

import { useEffect, useState } from "react";
import {
  Ban,
  CheckCircle2,
  ShieldAlert,
  ShieldCheck,
  Store,
  User as UserIcon,
  X,
} from "lucide-react";
import type { AdminUserItem } from "@/actions/adminUsers";
import { StatusBadge } from "@/components/dashboard/StatusBadge";
import { USER_ROLES, type UserRole } from "@/constants/domain";
import { formatDate } from "@/lib/format";

export function getUserInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0] ?? ""}${parts[1][0] ?? ""}`.toUpperCase();
  }
  return (name.slice(0, 2) || "PM").toUpperCase();
}

export function RoleBadge({ role }: { role: UserRole }) {
  if (role === "ADMIN") {
    return (
      <span className="inline-flex items-center gap-1.5 h-7 px-3 rounded-full bg-lilac text-xs font-semibold text-midnight">
        <ShieldCheck size={14} strokeWidth={1.75} aria-hidden="true" />
        <span>Admin</span>
      </span>
    );
  }
  if (role === "SELLER") {
    return (
      <span className="inline-flex items-center gap-1.5 h-7 px-3 rounded-full bg-mint text-xs font-semibold text-midnight">
        <Store size={14} strokeWidth={1.75} aria-hidden="true" />
        <span>Seller</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 h-7 px-3 rounded-full bg-sky text-xs font-semibold text-midnight">
      <UserIcon size={14} strokeWidth={1.75} aria-hidden="true" />
      <span>Buyer</span>
    </span>
  );
}

interface ManageUserModalProps {
  user: AdminUserItem;
  isLastAdmin: boolean;
  isSubmitting: boolean;
  onClose: () => void;
  onSaveRole: (role: UserRole) => Promise<void>;
  onToggleStatus: () => Promise<void>;
}

export function ManageUserModal({
  user,
  isLastAdmin,
  isSubmitting,
  onClose,
  onSaveRole,
  onToggleStatus,
}: ManageUserModalProps) {
  const [draftRole, setDraftRole] = useState<UserRole>(user.role);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        onClose();
      }
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-midnight/50 flex items-center justify-center p-4"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="manage-user-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md bg-snow border border-fog rounded-card shadow-[0_24px_48px_-12px_rgba(11,18,32,0.28)] flex flex-col overflow-hidden max-h-[90vh]"
      >
        {/* Header */}
        <div className="p-6 border-b border-fog flex items-start justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0">
            <span className="w-11 h-11 rounded-full bg-lilac border border-fog text-midnight text-sm font-semibold inline-flex items-center justify-center shrink-0">
              {getUserInitials(user.name)}
            </span>
            <div className="flex flex-col gap-1 min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <RoleBadge role={user.role} />
                <StatusBadge status={user.status} />
              </div>
              <h2
                id="manage-user-modal-title"
                className="font-heading text-h3 text-midnight leading-snug"
              >
                {user.name}
              </h2>
              <span className="text-xs text-slate truncate">{user.email}</span>
            </div>
          </div>

          <button
            type="button"
            aria-label="Close modal"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-chalk border border-fog text-midnight hover:bg-fog inline-flex items-center justify-center shrink-0 cursor-pointer"
          >
            <X size={18} strokeWidth={1.75} aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 flex flex-col gap-5 overflow-y-auto">
          {isLastAdmin ? (
            <div className="bg-midnight text-snow rounded-input p-3.5 flex items-start gap-2.5">
              <ShieldAlert
                size={18}
                strokeWidth={1.75}
                className="text-volt shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <p className="text-xs leading-relaxed">
                The only active admin cannot be demoted or blocked.
              </p>
            </div>
          ) : null}

          <div className="grid grid-cols-2 gap-3">
            <div className="bg-chalk border border-fog rounded-input p-3 flex flex-col gap-1">
              <span className="text-xs text-slate">Joined</span>
              <span className="text-xs font-semibold text-midnight tabular-nums">
                {formatDate(user.createdAt)}
              </span>
            </div>
            <div className="bg-chalk border border-fog rounded-input p-3 flex flex-col gap-1">
              <span className="text-xs text-slate">Phone</span>
              <span className="text-xs font-semibold text-midnight truncate">
                {user.phone ?? "Not added"}
              </span>
            </div>
          </div>

          {user.sellerApplication?.storeName ? (
            <div className="bg-chalk border border-fog rounded-input p-3.5 flex flex-col gap-1">
              <span className="text-xs text-slate">Seller Store</span>
              <span className="text-sm font-semibold text-midnight">
                {user.sellerApplication.storeName}
              </span>
            </div>
          ) : null}

          <div className="flex flex-col gap-2">
            <label
              htmlFor="manage-user-role"
              className="font-heading text-eyebrow uppercase text-slate"
            >
              Change Role
            </label>
            <div className="flex items-center gap-2">
              <select
                id="manage-user-role"
                value={draftRole}
                disabled={isSubmitting || isLastAdmin}
                onChange={(e) => setDraftRole(e.target.value as UserRole)}
                className="flex-1 h-10 px-3.5 rounded-input bg-chalk border border-fog text-sm font-semibold text-midnight disabled:opacity-50"
              >
                {USER_ROLES.map((role) => (
                  <option key={role} value={role}>
                    {role}
                  </option>
                ))}
              </select>
              <button
                type="button"
                disabled={
                  isSubmitting || isLastAdmin || draftRole === user.role
                }
                onClick={() => onSaveRole(draftRole)}
                className="h-10 px-4 rounded-full bg-volt text-midnight text-xs font-semibold hover:brightness-95 disabled:opacity-45 cursor-pointer disabled:cursor-not-allowed"
              >
                Save Role
              </button>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-fog bg-chalk/60">
          {user.status === "ACTIVE" ? (
            <button
              type="button"
              disabled={isSubmitting || isLastAdmin}
              onClick={onToggleStatus}
              className="w-full h-11 px-5 rounded-full bg-snow border border-error text-error hover:bg-error-tint text-sm font-semibold inline-flex items-center justify-center gap-2 disabled:opacity-45 cursor-pointer disabled:cursor-not-allowed"
            >
              <Ban size={17} strokeWidth={1.75} aria-hidden="true" />
              <span>{isSubmitting ? "Updating..." : "Block User"}</span>
            </button>
          ) : (
            <button
              type="button"
              disabled={isSubmitting}
              onClick={onToggleStatus}
              className="w-full h-11 px-5 rounded-full bg-volt text-midnight hover:brightness-95 text-sm font-semibold inline-flex items-center justify-center gap-2 disabled:opacity-45 cursor-pointer"
            >
              <CheckCircle2 size={17} strokeWidth={1.75} aria-hidden="true" />
              <span>{isSubmitting ? "Updating..." : "Unblock User"}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}