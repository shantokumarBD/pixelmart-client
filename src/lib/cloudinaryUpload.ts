import {
  getCloudinarySignAction,
  type CloudinaryUploadKind,
} from "@/actions/sellerProducts";
import {
  MAX_IMAGE_FILE_BYTES,
  MAX_PRODUCT_FILE_BYTES,
} from "@/constants/domain";

export type CloudinaryUploadResult =
  | {
      success: true;
      secureUrl: string;
      publicId: string;
      bytes: number;
    }
  | {
      success: false;
      message: string;
    };

interface CloudinaryApiResponse {
  secure_url?: string;
  public_id?: string;
  bytes?: number;
  error?: { message?: string };
}

export async function uploadToCloudinary(
  file: File,
  kind: CloudinaryUploadKind
): Promise<CloudinaryUploadResult> {
  const maxBytes =
    kind === "image" ? MAX_IMAGE_FILE_BYTES : MAX_PRODUCT_FILE_BYTES;
  const maxLabel = kind === "image" ? "5 MB" : "10 MB";

  if (file.size <= 0 || file.size > maxBytes) {
    return {
      success: false,
      message: `File size must be between 1 byte and ${maxLabel}`,
    };
  }

  const signRes = await getCloudinarySignAction(kind);
  if (!signRes.success) {
    return { success: false, message: signRes.message };
  }

  const sign = signRes.data;
  const formData = new FormData();
  formData.append("file", file);
  formData.append("api_key", sign.apiKey);
  formData.append("timestamp", String(sign.timestamp));
  formData.append("signature", sign.signature);
  formData.append("folder", sign.folder);

  if (sign.uploadType === "authenticated") {
    formData.append("type", "authenticated");
  }

  const uploadUrl = `https://api.cloudinary.com/v1_1/${sign.cloudName}/${sign.resourceType}/upload`;

  try {
    const res = await fetch(uploadUrl, {
      method: "POST",
      body: formData,
    });

    const json = (await res.json()) as CloudinaryApiResponse;
    if (!res.ok || !json.secure_url || !json.public_id) {
      return {
        success: false,
        message: json.error?.message ?? "Cloudinary upload failed",
      };
    }

    return {
      success: true,
      secureUrl: json.secure_url,
      publicId: json.public_id,
      bytes: json.bytes ?? file.size,
    };
  } catch {
    return {
      success: false,
      message: "Network error while uploading to Cloudinary",
    };
  }
}