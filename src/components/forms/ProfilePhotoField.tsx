"use client";

import { useId, useState } from "react";
import Image from "next/image";
import { Upload, User } from "lucide-react";
import { uploadImageToImgbb } from "@/actions/upload";
import { useToast } from "@/components/shared/ToastProvider";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const ALLOWED_IMAGE_HOSTS = new Set([
  "res.cloudinary.com",
  "lh3.googleusercontent.com",
  "i.ibb.co",
  "i.ibb.co.com",
  "avatars.githubusercontent.com",
  "images.unsplash.com",
  "i.imgur.com",
]);

function isSupportedImageUrl(raw: string): boolean {
  if (!raw) return true;
  try {
    const parsed = new URL(raw);
    return (
      parsed.protocol === "https:" &&
      ALLOWED_IMAGE_HOSTS.has(parsed.hostname.toLowerCase())
    );
  } catch {
    return false;
  }
}

interface ProfilePhotoFieldProps {
  name?: string;
  initialUrl?: string;
  disabled?: boolean;
}

export function ProfilePhotoField({
  name = "image",
  initialUrl = "",
  disabled = false,
}: ProfilePhotoFieldProps) {
  const fileInputId = useId();
  const { showToast } = useToast();

  const [mode, setMode] = useState<"link" | "upload">("link");
  const [imageUrl, setImageUrl] = useState(initialUrl);
  const [fileName, setFileName] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const [previewFailed, setPreviewFailed] = useState(false);

  const hasUnsupportedHost =
    Boolean(imageUrl) && !isSupportedImageUrl(imageUrl);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    setIsUploading(true);

    const uploadData = new FormData();
    uploadData.set("image", file);

    const result = await uploadImageToImgbb(uploadData);
    setIsUploading(false);

    if (!result.success) {
      setFileName("");
      showToast({
        title: "Upload failed",
        description: result.message,
        tone: "error",
      });
      return;
    }

    setPreviewFailed(false);
    setImageUrl(result.url);
    showToast({
      title: "Photo uploaded",
      description: "Profile photo ready to save.",
      tone: "success",
    });
  }

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between gap-2">
        <Label>Profile photo</Label>
        <span className="font-caption text-caption text-slate">Optional</span>
      </div>

      <input
        type="hidden"
        name={name}
        value={hasUnsupportedHost ? initialUrl : imageUrl}
      />

      <div className="flex flex-col sm:flex-row sm:items-center gap-3 p-3 sm:p-2.5 rounded-input bg-chalk border border-fog">
        <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-lilac border border-fog overflow-hidden shrink-0 flex items-center justify-center">
          {imageUrl && !previewFailed ? (
            <Image
              src={imageUrl}
              alt="Profile photo preview"
              width={56}
              height={56}
              unoptimized
              onError={() => setPreviewFailed(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <User size={22} strokeWidth={1.75} className="text-iris" aria-hidden="true" />
          )}
        </div>

        <div className="w-full flex-1 min-w-0 flex flex-col gap-2">
          <div
            role="tablist"
            aria-label="Profile photo source"
            className="grid grid-cols-2 gap-1 p-1 rounded-full bg-snow border border-fog"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === "link"}
              onClick={() => setMode("link")}
              className={`h-9 sm:h-7 px-2.5 sm:px-3 rounded-full whitespace-nowrap font-label text-xs sm:text-label-sm transition-colors duration-micro cursor-pointer ${
                mode === "link"
                  ? "bg-midnight text-snow"
                  : "text-slate hover:text-midnight"
              }`}
            >
              Image link
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={mode === "upload"}
              onClick={() => setMode("upload")}
              className={`h-9 sm:h-7 px-2.5 sm:px-3 rounded-full whitespace-nowrap font-label text-xs sm:text-label-sm transition-colors duration-micro cursor-pointer ${
                mode === "upload"
                  ? "bg-midnight text-snow"
                  : "text-slate hover:text-midnight"
              }`}
            >
              Upload
            </button>
          </div>

          {mode === "link" ? (
            <Input
              type="url"
              value={imageUrl}
              disabled={disabled || isUploading}
              onChange={(e) => {
                setPreviewFailed(false);
                setImageUrl(e.target.value.trim());
              }}
              placeholder="https://i.ibb.co/... or Upload tab"
              className="h-10 sm:h-9 px-3 text-caption"
            />
          ) : (
            <div>
              <input
                id={fileInputId}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                disabled={disabled || isUploading}
                onChange={handleFileChange}
                className="sr-only"
              />
              <label
                htmlFor={fileInputId}
                className="w-full h-10 sm:h-9 px-3 rounded-input bg-snow border border-fog hover:bg-fog/50 text-caption text-midnight font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors duration-micro"
              >
                <Upload size={16} strokeWidth={1.75} className="text-iris shrink-0" aria-hidden="true" />
                <span className="truncate">
                  {isUploading ? "Uploading..." : fileName || "Choose PNG / JPG"}
                </span>
              </label>
            </div>
          )}
        </div>
      </div>

      {hasUnsupportedHost ? (
        <p className="font-caption text-caption text-error">
          Use the Upload tab or an HTTPS link from Cloudinary, ImgBB, GitHub,
          Unsplash, or Imgur.
        </p>
      ) : null}
    </div>
  );
}