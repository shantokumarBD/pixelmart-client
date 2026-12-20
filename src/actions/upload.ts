"use server";

import { MAX_IMAGE_FILE_BYTES } from "@/constants/domain";
import { serverEnv } from "@/lib/server-env";

const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;

export type UploadImageResult =
  | { success: true; url: string; message: string }
  | { success: false; message: string };

interface ImgbbApiResponse {
  success?: boolean;
  data?: {
    url?: string;
    display_url?: string;
  };
  error?: {
    message?: string;
  };
}

export async function uploadImageToImgbb(
  formData: FormData
): Promise<UploadImageResult> {
  const file = formData.get("image");

  if (!(file instanceof File) || file.size === 0) {
    return { success: false, message: "Please select an image file" };
  }

  const isAllowedType = (ALLOWED_IMAGE_TYPES as readonly string[]).includes(
    file.type
  );
  if (!isAllowedType) {
    return {
      success: false,
      message: "Only PNG, JPG, and WebP images are allowed",
    };
  }

  if (file.size > MAX_IMAGE_FILE_BYTES) {
    return { success: false, message: "Image must be 5 MB or smaller" };
  }

  try {
    const arrayBuffer = await file.arrayBuffer();
    const base64Image = Buffer.from(arrayBuffer).toString("base64");

    const body = new URLSearchParams();
    body.set("image", base64Image);

    const response = await fetch(
      `https://api.imgbb.com/1/upload?key=${encodeURIComponent(serverEnv.IMGBB_API_KEY)}`,
      {
        method: "POST",
        body,
      }
    );

    if (!response.ok) {
      return {
        success: false,
        message: "Image upload failed. Please try again.",
      };
    }

    const result = (await response.json()) as ImgbbApiResponse;
    const imageUrl = result.data?.display_url ?? result.data?.url;

    if (!result.success || !imageUrl) {
      return {
        success: false,
        message: result.error?.message ?? "Could not upload image",
      };
    }

    return {
      success: true,
      url: imageUrl,
      message: "Image uploaded successfully",
    };
  } catch {
    return {
      success: false,
      message: "Network error while uploading image",
    };
  }
}