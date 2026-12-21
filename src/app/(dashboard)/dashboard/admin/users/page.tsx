import { Suspense } from "react";
import { fetchAdminUsers } from "@/actions/adminUsers";
import { AdminUsersView } from "@/components/dashboard/AdminUsersView";
import { requireRole } from "@/lib/auth/session";

async function AdminUsersLoader() {
  await requireRole("ADMIN");
  const users = await fetchAdminUsers();

  if (!users) {
    return (
      <div className="bg-snow border border-fog rounded-card p-8 text-center flex flex-col gap-2">
        <h2 className="font-heading text-h3 text-midnight">
          Could not load users
        </h2>
        <p className="text-sm text-slate">
          Make sure PixelMart server is running on port 8000 and refresh the page.
        </p>
      </div>
    );
  }

  return <AdminUsersView initialUsers={users} />;
}

export default function AdminUsersPage() {
  return (
    <Suspense
      fallback={
        <div className="flex flex-col gap-6">
          <div className="h-20 rounded-card bg-snow border border-fog animate-pulse" />
          <div className="h-96 rounded-card bg-snow border border-fog animate-pulse" />
        </div>
      }
    >
      <AdminUsersLoader />
    </Suspense>
  );
}