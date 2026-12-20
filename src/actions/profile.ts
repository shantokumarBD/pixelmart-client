"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { ROUTES, type UserRole, type UserStatus } from "@/constants/domain";
import { authFetch } from "@/lib/auth/session";

export interface ProfileUser {
  _id: string;
  name: string;
  email: string;
  image: string | null;
  role: UserRole;
  status: UserStatus;
  phone: string | null;
  bio: string | null;
  createdAt: string;
}

export type UpdateProfileResult =
  | { success: true; message: string; data: ProfileUser }
  | { success: false; message: string };

interface ApiResponse<T> {
  success?: boolean;
  message?: string;
  data?: T;
}

const optionalUrlSchema = z
  .string()
  .trim()
  .url("Image must be a valid URL")
  .refine(
    (val) => val.startsWith("https://") || val.startsWith("http://"),
    "Image URL must start with http:// or https://"
  )
  .nullable();

const updateProfileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters")
    .max(80, "Name cannot exceed 80 characters"),
  image: optionalUrlSchema,
  phone: z
    .string()
    .trim()
    .min(6, "Phone must be at least 6 characters")
    .max(20, "Phone cannot exceed 20 characters")
    .nullable(),
  bio: z
    .string()
    .trim()
    .max(240, "Bio cannot exceed 240 characters")
    .nullable(),
});

function toNullableText(value: FormDataEntryValue | null): string | null {
  const text = String(value ?? "").trim();
  return text.length > 0 ? text : null;
}

export async function fetchMyProfile(): Promise<ProfileUser | null> {
  const response = await authFetch("/api/users/me");
  if (!response.ok) {
    return null;
  }

  const json = (await response.json()) as ApiResponse<ProfileUser>;
  if (!json.success || !json.data) {
    return null;
  }

  return json.data;
}

export async function updateMyProfile(
  formData: FormData
): Promise<UpdateProfileResult> {
  const rawPayload = {
    name: String(formData.get("name") ?? "").trim(),
    image: toNullableText(formData.get("image")),
    phone: toNullableText(formData.get("phone")),
    bio: toNullableText(formData.get("bio")),
  };

  const parsed = updateProfileSchema.safeParse(rawPayload);
  if (!parsed.success) {
    return {
      success: false,
      message: parsed.error.issues[0]?.message ?? "Please check your profile inputs",
    };
  }

  try {
    const response = await authFetch("/api/users/me", {
      method: "PATCH",
      body: JSON.stringify(parsed.data),
    });

    const json = (await response.json()) as ApiResponse<ProfileUser>;

    if (!response.ok || !json.success || !json.data) {
      return {
        success: false,
        message: json.message ?? "Could not update profile",
      };
    }

    revalidatePath(ROUTES.profile);

    return {
      success: true,
      message: json.message ?? "Profile updated successfully",
      data: json.data,
    };
  } catch (error: unknown) {
    const isNextRedirect =
      error instanceof Error &&
      "digest" in error &&
      String((error as { digest?: unknown }).digest).startsWith("NEXT_REDIRECT");

    if (isNextRedirect) {
      throw error;
    }

    return {
      success: false,
      message: "Could not reach server. Please try again.",
    };
  }
}