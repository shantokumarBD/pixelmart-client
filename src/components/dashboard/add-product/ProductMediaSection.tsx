"use client";

import { ImagePlus, Plus, Trash2, Upload, X } from "lucide-react";
import Image from "next/image";

interface ProductMediaSectionProps {
  thumbnailUrl: string;
  thumbnailName: string;
  previewUrls: string[];
  isUploadingThumb: boolean;
  isUploadingPreviews: boolean;
  onThumbnailUpload: (file?: File | null) => void;
  onRemoveThumbnail: () => void;
  onPreviewUpload: (files: FileList | null) => void;
  onRemovePreview: (index: number) => void;
}

export function ProductMediaSection({
  thumbnailUrl,
  thumbnailName,
  previewUrls,
  isUploadingThumb,
  isUploadingPreviews,
  onThumbnailUpload,
  onRemoveThumbnail,
  onPreviewUpload,
  onRemovePreview,
}: ProductMediaSectionProps) {
  return (
    <section className="bg-snow border border-fog rounded-card p-6 shadow-[0_4px_20px_-8px_rgba(11,18,32,0.06)] flex flex-col gap-5">
      <div className="flex items-center justify-between gap-3 border-b border-fog pb-4">
        <div className="flex items-center gap-3">
          <span className="w-9 h-9 rounded-full bg-sky text-midnight inline-flex items-center justify-center shrink-0">
            <ImagePlus size={18} strokeWidth={1.75} aria-hidden="true" />
          </span>
          <div>
            <h3 className="font-heading text-h4 text-midnight">2. Media</h3>
            <span className="text-xs text-slate">
              Cover thumbnail and up to 5 preview images
            </span>
          </div>
        </div>
        <span className="px-2.5 py-1 rounded-full bg-chalk text-slate text-xs">
          Max 5 MB each
        </span>
      </div>

      {/* Thumbnail */}
      <div className="grid grid-cols-1 sm:grid-cols-[220px_1fr] gap-4 items-stretch">
        <div className="relative rounded-thumb overflow-hidden border border-fog bg-chalk aspect-[4/3] flex items-center justify-center">
          {thumbnailUrl ? (
             
            <Image
              src={thumbnailUrl}
              alt="Uploaded thumbnail"
              fill
              sizes="(max-width: 639px) 100vw, 220px"
              className="object-cover"
            />
          ) : (
            <span className="text-xs text-slate">No cover yet</span>
          )}
        </div>

        <div className="min-w-0 border border-dashed border-fog rounded-input bg-chalk/60 p-4 flex flex-col justify-between gap-3">
          <div className="min-w-0 flex flex-col gap-1">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-midnight truncate">
                {thumbnailName || "Cover thumbnail required"}
              </span>
              {thumbnailUrl ? (
                <span className="px-2.5 py-0.5 rounded-full bg-mint text-midnight text-xs font-medium shrink-0">
                  Ready
                </span>
              ) : null}
            </div>
            <span className="text-xs text-slate">
              PNG, JPG, or WEBP · 4:3 aspect ratio recommended
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label
              htmlFor="thumbnail-input"
              className="h-9 px-4 rounded-full bg-snow border border-fog text-midnight hover:bg-fog text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Upload size={15} strokeWidth={1.75} aria-hidden="true" />
              <span>
                {isUploadingThumb
                  ? "Uploading..."
                  : thumbnailUrl
                  ? "Replace image"
                  : "Upload cover"}
              </span>
            </label>
            {thumbnailUrl ? (
              <button
                type="button"
                onClick={onRemoveThumbnail}
                className="h-9 px-3.5 rounded-full text-error hover:bg-error-tint text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
              >
                <Trash2 size={15} strokeWidth={1.75} aria-hidden="true" />
                <span>Remove</span>
              </button>
            ) : null}
            <input
              id="thumbnail-input"
              type="file"
              accept="image/png,image/jpeg,image/webp"
              disabled={isUploadingThumb}
              onChange={(e) => onThumbnailUpload(e.target.files?.[0])}
              className="sr-only"
            />
          </div>
        </div>
      </div>

      {/* Gallery Previews */}
      <div className="flex flex-col gap-2.5 pt-1">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold text-midnight">
            Preview Images (optional, up to 5)
          </span>
          <span className="px-2.5 py-0.5 rounded-full bg-chalk border border-fog text-xs text-midnight tabular-nums">
            {previewUrls.length} / 5 uploaded
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {previewUrls.map((url, idx) => (
            <div
              key={url}
              className="relative rounded-thumb border border-fog bg-chalk p-2"
            >
              <div className="relative rounded-input overflow-hidden aspect-[4/3] bg-snow">
                { }
                <Image
                  src={url}
                  alt={`Preview ${idx + 1}`}
                  fill
                  sizes="(max-width: 639px) 50vw, 180px"
                  className="object-cover"
                />
                <button
                  type="button"
                  aria-label={`Remove preview ${idx + 1}`}
                  onClick={() => onRemovePreview(idx)}
                  className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-snow text-midnight hover:bg-error-tint hover:text-error inline-flex items-center justify-center cursor-pointer"
                >
                  <X size={13} strokeWidth={2} aria-hidden="true" />
                </button>
              </div>
            </div>
          ))}

          {previewUrls.length < 5 ? (
            <label
              htmlFor="gallery-input"
              className="rounded-thumb border border-dashed border-fog bg-chalk/40 hover:bg-chalk hover:border-iris p-4 flex flex-col items-center justify-center gap-1.5 text-center min-h-[120px] cursor-pointer"
            >
              <Plus size={18} strokeWidth={1.75} aria-hidden="true" />
              <span className="text-xs font-semibold text-midnight">
                {isUploadingPreviews ? "Uploading..." : "Add previews"}
              </span>
              <input
                id="gallery-input"
                type="file"
                accept="image/png,image/jpeg,image/webp"
                multiple
                disabled={isUploadingPreviews}
                onChange={(e) => onPreviewUpload(e.target.files)}
                className="sr-only"
              />
            </label>
          ) : null}
        </div>
      </div>
    </section>
  );
}