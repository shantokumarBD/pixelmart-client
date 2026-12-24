"use client";

import { useState } from "react";
import { useToast } from "@/components/shared/ToastProvider";
import { DIGITAL_FILE_TYPES, type DigitalFileType } from "@/constants/domain";
import { uploadToCloudinary } from "@/lib/cloudinaryUpload";
import { formatFileSize } from "@/lib/format";

const ALLOWED_IMAGE_MIME_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/webp",
]);

function detectFileType(filename: string): DigitalFileType | null {
  const ext = filename.split(".").pop()?.toUpperCase();
  if (!ext) return null;
  return (DIGITAL_FILE_TYPES as readonly string[]).includes(ext)
    ? (ext as DigitalFileType)
    : null;
}

function isSupportedImageFile(file: File): boolean {
  if (file.type && ALLOWED_IMAGE_MIME_TYPES.has(file.type.toLowerCase())) {
    return true;
  }
  const ext = file.name.split(".").pop()?.toLowerCase();
  return ext === "png" || ext === "jpg" || ext === "jpeg" || ext === "webp";
}

export function useProductUploads() {
  const { showToast } = useToast();

  const [thumbnailUrl, setThumbnailUrl] = useState("");
  const [thumbnailName, setThumbnailName] = useState("");
  const [previewUrls, setPreviewUrls] = useState<string[]>([]);
  const [isUploadingThumb, setIsUploadingThumb] = useState(false);
  const [isUploadingPreviews, setIsUploadingPreviews] = useState(false);

  const [storageKey, setStorageKey] = useState("");
  const [fileName, setFileName] = useState("");
  const [fileSizeBytes, setFileSizeBytes] = useState(0);
  const [fileType, setFileType] = useState<DigitalFileType>("ZIP");
  const [isUploadingFile, setIsUploadingFile] = useState(false);

  async function handleThumbnailUpload(file?: File | null) {
    if (!file) return;

    if (!isSupportedImageFile(file)) {
      showToast({
        title: "Unsupported image format",
        description: "Please upload a PNG, JPG, or WEBP thumbnail image.",
        tone: "error",
      });
      return;
    }

    setIsUploadingThumb(true);
    const result = await uploadToCloudinary(file, "image");
    setIsUploadingThumb(false);

    if (!result.success) {
      showToast({
        title: "Thumbnail upload failed",
        description: result.message,
        tone: "error",
      });
      return;
    }

    setThumbnailUrl(result.secureUrl);
    setThumbnailName(file.name);
    showToast({
      title: "Thumbnail uploaded",
      description: `${file.name} is ready.`,
      tone: "success",
    });
  }

  function removeThumbnail() {
    setThumbnailUrl("");
    setThumbnailName("");
  }

  async function handlePreviewUpload(files: FileList | null) {
    if (!files || files.length === 0) return;
    const remainingSlots = 5 - previewUrls.length;
    if (remainingSlots <= 0) {
      showToast({
        title: "Preview limit reached",
        description: "You can attach up to 5 preview images.",
        tone: "error",
      });
      return;
    }

    const picked = Array.from(files).slice(0, remainingSlots);
    const validImages = picked.filter(isSupportedImageFile);

    if (validImages.length < picked.length) {
      showToast({
        title: "Unsupported preview image skipped",
        description: "Only PNG, JPG, and WEBP images are allowed.",
        tone: "error",
      });
    }

    if (validImages.length === 0) return;

    setIsUploadingPreviews(true);

    const uploaded: string[] = [];
    for (const file of validImages) {
      const result = await uploadToCloudinary(file, "image");
      if (result.success) {
        uploaded.push(result.secureUrl);
      } else {
        showToast({
          title: `Failed: ${file.name}`,
          description: result.message,
          tone: "error",
        });
      }
    }

    setIsUploadingPreviews(false);
    if (uploaded.length > 0) {
      setPreviewUrls((prev) => [...prev, ...uploaded].slice(0, 5));
    }
  }

  function removePreview(index: number) {
    setPreviewUrls((prev) => prev.filter((_, i) => i !== index));
  }

  async function handleDeliverableUpload(file?: File | null) {
    if (!file) return;

    const detected = detectFileType(file.name);
    if (!detected) {
      showToast({
        title: "Unsupported file format",
        description: `Allowed formats: ${DIGITAL_FILE_TYPES.join(", ")}`,
        tone: "error",
      });
      return;
    }

    setIsUploadingFile(true);
    const result = await uploadToCloudinary(file, "product_file");
    setIsUploadingFile(false);

    if (!result.success) {
      showToast({
        title: "File upload failed",
        description: result.message,
        tone: "error",
      });
      return;
    }

    setStorageKey(result.publicId);
    setFileName(file.name);
    setFileSizeBytes(result.bytes);
    setFileType(detected);

    showToast({
      title: "Private deliverable uploaded",
      description: `${file.name} (${formatFileSize(result.bytes)}) secured.`,
      tone: "success",
    });
  }

  function resetUploads() {
    setThumbnailUrl("");
    setThumbnailName("");
    setPreviewUrls([]);
    setStorageKey("");
    setFileName("");
    setFileSizeBytes(0);
    setFileType("ZIP");
  }

  return {
    thumbnailUrl,
    thumbnailName,
    previewUrls,
    storageKey,
    fileName,
    fileSizeBytes,
    fileType,
    setFileType,
    isUploadingThumb,
    isUploadingPreviews,
    isUploadingFile,
    isUploadingAny: isUploadingThumb || isUploadingPreviews || isUploadingFile,
    handleThumbnailUpload,
    removeThumbnail,
    handlePreviewUpload,
    removePreview,
    handleDeliverableUpload,
    resetUploads,
  };
}