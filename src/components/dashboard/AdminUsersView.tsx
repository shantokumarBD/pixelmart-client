"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import {
  updateAdminUserRoleAction,
  updateAdminUserStatusAction,
  type AdminUserItem,
} from "@/actions/adminUsers";
import { DataTable, type DataTableColumn } from "@/components/dashboard/DataTable";
import {
  getUserInitials,
  ManageUserModal,
  RoleBadge,
} from "@/components/dashboard/ManageUserModal";
import { StatusBadge } from "@/components/dashboard/StatusBadge";
import { useToast } from "@/components/shared/ToastProvider";
import type { UserRole, UserStatus } from "@/constants/domain";
import { formatDate } from "@/lib/format";

interface AdminUsersViewProps {
  initialUsers: AdminUserItem[];
}

export function AdminUsersView({ initialUsers }: AdminUsersViewProps) {
  const router = useRouter();
  const { showToast } = useToast();

  const [users, setUsers] = useState<AdminUserItem[]>(initialUsers);
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState<"ALL" | UserRole>("ALL");
  const [statusFilter, setStatusFilter] = useState<"ALL" | UserStatus>("ALL");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const activeAdminCount = useMemo(
    () =>
      users.filter((u) => u.role === "ADMIN" && u.status === "ACTIVE").length,
    [users]
  );

  const filteredUsers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return users.filter((user) => {
      if (roleFilter !== "ALL" && user.role !== roleFilter) return false;
      if (statusFilter !== "ALL" && user.status !== statusFilter) return false;
      if (!q) return true;
      return (
        user.name.toLowerCase().includes(q) ||
        user.email.toLowerCase().includes(q)
      );
    });
  }, [users, searchQuery, roleFilter, statusFilter]);

  const selectedUser = useMemo(
    () => users.find((u) => u._id === selectedId) ?? null,
    [users, selectedId]
  );

  function applyUpdatedUser(updated: AdminUserItem) {
    setUsers((prev) =>
      prev.map((item) => (item._id === updated._id ? updated : item))
    );
    router.refresh();
  }

  async function handleSaveRole(nextRole: UserRole) {
    if (!selectedUser || isSubmitting || nextRole === selectedUser.role) {
      return;
    }

    setIsSubmitting(true);
    const result = await updateAdminUserRoleAction(selectedUser._id, nextRole);
    setIsSubmitting(false);

    if (!result.success) {
      showToast({
        title: "Role update failed",
        description: result.message,
        tone: "error",
      });
      return;
    }

    applyUpdatedUser(result.data);
    showToast({
      title: "Role updated",
      description: `${selectedUser.name} is now ${result.data.role}.`,
      tone: "success",
    });
  }

  async function handleToggleStatus() {
    if (!selectedUser || isSubmitting) return;

    const nextStatus: UserStatus =
      selectedUser.status === "ACTIVE" ? "BLOCKED" : "ACTIVE";

    setIsSubmitting(true);
    const result = await updateAdminUserStatusAction(
      selectedUser._id,
      nextStatus
    );
    setIsSubmitting(false);

    if (!result.success) {
      showToast({
        title: "Status update failed",
        description: result.message,
        tone: "error",
      });
      return;
    }

    applyUpdatedUser(result.data);
    showToast({
      title: nextStatus === "BLOCKED" ? "User blocked" : "User unblocked",
      description: result.message,
      tone: nextStatus === "BLOCKED" ? "info" : "success",
    });
  }

  const columns: DataTableColumn<AdminUserItem>[] = [
    {
      key: "user",
      header: "User",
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
              {getUserInitials(row.name)}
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
      key: "role",
      header: "Role",
      cell: (row) => <RoleBadge role={row.role} />,
    },
    {
      key: "status",
      header: "Status",
      cell: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: "createdAt",
      header: "Registered",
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
      cell: (row) => (
        <button
          type="button"
          onClick={() => setSelectedId(row._id)}
          className="h-9 px-4 rounded-full bg-snow border border-fog text-midnight hover:bg-volt hover:border-volt text-xs font-semibold transition-colors duration-micro cursor-pointer"
        >
          Manage
        </button>
      ),
    },
  ];

  const isLastAdmin =
    selectedUser !== null &&
    selectedUser.role === "ADMIN" &&
    selectedUser.status === "ACTIVE" &&
    activeAdminCount <= 1;

  return (
    <div className="flex flex-col gap-6">
      {/* Toolbar */}
      <section
        aria-label="User filters"
        className="bg-snow border border-fog rounded-card p-4 shadow-[0_8px_24px_-12px_rgba(11,18,32,0.08)] flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3"
      >
        <div className="flex flex-wrap items-center gap-3 flex-1">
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
              aria-label="Search users by name or email"
              placeholder="Search by name or email..."
              className="w-full h-11 pl-10 pr-4 rounded-input bg-chalk border border-fog text-sm text-midnight placeholder:text-slate focus:outline-none focus:border-iris focus:ring-2 focus:ring-iris"
            />
          </div>

          <select
            aria-label="Filter by role"
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value as "ALL" | UserRole)}
            className="h-11 pl-4 pr-8 rounded-input bg-chalk border border-fog text-xs font-semibold text-midnight focus:outline-none focus:border-iris focus:ring-2 focus:ring-iris cursor-pointer"
          >
            <option value="ALL">Role: All</option>
            <option value="ADMIN">Role: Admin</option>
            <option value="SELLER">Role: Seller</option>
            <option value="BUYER">Role: Buyer</option>
          </select>

          <select
            aria-label="Filter by account status"
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as "ALL" | UserStatus)
            }
            className="h-11 pl-4 pr-8 rounded-input bg-chalk border border-fog text-xs font-semibold text-midnight focus:outline-none focus:border-iris focus:ring-2 focus:ring-iris cursor-pointer"
          >
            <option value="ALL">Status: All</option>
            <option value="ACTIVE">Status: Active</option>
            <option value="BLOCKED">Status: Blocked</option>
          </select>
        </div>

        <span className="inline-flex items-center self-start lg:self-auto h-8 px-3.5 rounded-full bg-chalk border border-fog text-xs font-medium text-slate tabular-nums shrink-0">
          {filteredUsers.length} of {users.length} shown
        </span>
      </section>

      {/* Full-Width Users Table */}
      <DataTable
        rows={filteredUsers}
        columns={columns}
        getRowId={(row) => row._id}
        emptyTitle="No users found"
        emptyDescription="No accounts match the selected role, status, or search filter."
        renderMobileCard={(row) => (
          <article
            className={`border rounded-thumb p-4 flex flex-col gap-3 ${
              row.status === "BLOCKED"
                ? "bg-error-tint/25 border-error/40"
                : "bg-chalk/40 border-fog"
            }`}
          >
            <div className="flex items-start justify-between gap-2.5">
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
              <StatusBadge status={row.status} />
            </div>

            <div className="flex items-center justify-between gap-2 pt-2 border-t border-fog">
              <RoleBadge role={row.role} />
              <span className="text-xs text-slate tabular-nums">
                {formatDate(row.createdAt)}
              </span>
            </div>

            <button
              type="button"
              onClick={() => setSelectedId(row._id)}
              className="w-full min-h-[42px] rounded-full bg-midnight text-snow text-xs font-semibold cursor-pointer"
            >
              Manage User
            </button>
          </article>
        )}
      />

      {selectedUser ? (
        <ManageUserModal
          key={selectedUser._id}
          user={selectedUser}
          isLastAdmin={isLastAdmin}
          isSubmitting={isSubmitting}
          onClose={() => setSelectedId(null)}
          onSaveRole={handleSaveRole}
          onToggleStatus={handleToggleStatus}
        />
      ) : null}
    </div>
  );
}