"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import {
  ROUTES,
  USER_ROLES,
  USER_STATUSES,
  type SellerApplicationStatus,
  type UserRole,
  type UserStatus,
} from "@/constants/domain";
import {
  authFetch,
  requireRole,
  rethrowIfRedirect,
} from "@/lib/auth/session";

export interface AdminUserItem {
  _id: string;
  name: string;
  email: string;
  image?: string | null;
  role: UserRole;
  status: UserStatus;
  phone?: string | null;
  bio?: string | null;
  sellerApplication?: {
    storeName: string | null;
    status: SellerApplicationStatus;
  };
  createdAt: string;
}

interface ApiResponse<T> {
  success?: boolean;
  message?: string;
  data?: T;
}

export type UserMutationResult =
  | { success: true; message: string; data: AdminUserItem }
  | { success: false; message: string };

const roleSchema = z.object({
  role: z.enum(USER_ROLES),
});

const statusSchema = z.object({
  status: z.enum(USER_STATUSES),
});

export async function fetchAdminUsers(): Promise<AdminUserItem[] | null> {
  await requireRole("ADMIN");

  const response = await authFetch("/api/users?limit=50");
  if (!response.ok) {
    return null;
  }

  const json = (await response.json()) as ApiResponse<AdminUserItem[]>;
  if (!json.success || !Array.isArray(json.data)) {
    return null;
  }

  return json.data;
}

export async function updateAdminUserRoleAction(
  userId: string,
  role: UserRole
): Promise<UserMutationResult> {
  await requireRole("ADMIN");

  const parsed = roleSchema.safeParse({ role });
  if (!parsed.success) {
    return {
      success: false,
      message: parsed.error.issues[0]?.message ?? "Invalid user role",
    };
  }

  try {
    const response = await authFetch(`/api/users/${userId}/role`, {
      method: "PATCH",
      body: JSON.stringify(parsed.data),
    });

    const json = (await response.json()) as ApiResponse<AdminUserItem>;
    if (!response.ok || !json.success || !json.data) {
      return {
        success: false,
        message: json.message ?? "Could not update user role",
      };
    }

    revalidatePath(ROUTES.adminUsers);

    return {
      success: true,
      message: json.message ?? "User role updated",
      data: json.data,
    };
  } catch (error: unknown) {
    rethrowIfRedirect(error);
    return {
      success: false,
      message: "Could not reach server. Please try again.",
    };
  }
}

export async function updateAdminUserStatusAction(
  userId: string,
  status: UserStatus
): Promise<UserMutationResult> {
  await requireRole("ADMIN");

  const parsed = statusSchema.safeParse({ status });
  if (!parsed.success) {
    return {
      success: false,
      message: parsed.error.issues[0]?.message ?? "Invalid user status",
    };
  }

  try {
    const response = await authFetch(`/api/users/${userId}/status`, {
      method: "PATCH",
      body: JSON.stringify(parsed.data),
    });

    const json = (await response.json()) as ApiResponse<AdminUserItem>;
    if (!response.ok || !json.success || !json.data) {
      return {
        success: false,
        message: json.message ?? "Could not update user status",
      };
    }

    revalidatePath(ROUTES.adminUsers);

    return {
      success: true,
      message: json.message ?? "User status updated",
      data: json.data,
    };
  } catch (error: unknown) {
    rethrowIfRedirect(error);
    return {
      success: false,
      message: "Could not reach server. Please try again.",
    };
  }
}