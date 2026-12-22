"use client";

import { useState } from "react";
import { useToast } from "@/components/shared/ToastProvider";
import { DIGITAL_FILE_TYPES, type DigitalFileType } from "@/constants/domain";
import { uploadToCloudinary } from "@/lib/cloudinaryUpload";
import { formatFileSize } from "@/lib/format";

function detectFileType(filename: string): DigitalFileType | null {
  const ext = filename.split(".").pop()?.toUpperCase();
  if (!ext) return null;
  return (DIGITAL_FILE_TYPES as readonly string[]).includes(ext)
    ? (ext as DigitalFileType)
    : null;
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
    setIsUploadingPreviews(true);

    const uploaded: string[] = [];
    for (const file of picked) {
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
    const detected = detectFileType(file.name);
    if (detected) setFileType(detected);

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