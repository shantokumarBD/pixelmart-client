"use client";

import { FolderArchive, Lock, Upload } from "lucide-react";
import { DIGITAL_FILE_TYPES, type DigitalFileType } from "@/constants/domain";
import { formatFileSize } from "@/lib/format";

interface ProductDeliverableSectionProps {
  storageKey: string;
  fileName: string;
  fileSizeBytes: number;
  fileType: DigitalFileType;
  isUploadingFile: boolean;
  onFileTypeChange: (value: DigitalFileType) => void;
  onDeliverableUpload: (file?: File | null) => void;
}

export function ProductDeliverableSection({
  storageKey,
  fileName,
  fileSizeBytes,
  fileType,
  isUploadingFile,
  onFileTypeChange,
  onDeliverableUpload,
}: ProductDeliverableSectionProps) {
  return (
    <section className="bg-snow border border-fog rounded-card p-6 shadow-[0_4px_20px_-8px_rgba(11,18,32,0.06)] flex flex-col gap-5">
      <div className="flex items-center justify-between gap-3 border-b border-fog pb-4">
        <div className="flex items-center gap-3">
          <span className="w-9 h-9 rounded-full bg-mint text-midnight inline-flex items-center justify-center shrink-0">
            <FolderArchive size={18} strokeWidth={1.75} aria-hidden="true" />
          </span>
          <div>
            <h3 className="font-heading text-h4 text-midnight">
              3. Digital file
            </h3>
            <span className="text-xs text-slate">
              Private deliverable downloaded by verified buyers
            </span>
          </div>
        </div>
        <span className="px-2.5 py-1 rounded-full bg-chalk text-slate text-xs">
          Max 10 MB
        </span>
      </div>

      <div className="border border-dashed border-fog rounded-input bg-chalk/60 p-5 flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-midnight truncate">
            {fileName || "No deliverable file uploaded yet"}
          </p>
          <p className="text-xs text-slate">
            Accepted: .zip, .pdf, .fig, .psd, .ai, .sketch, .html, .mp4, .epub
          </p>
        </div>
        <label
          htmlFor="digital-file-input"
          className="h-9 px-4 rounded-full bg-snow border border-fog text-midnight hover:bg-fog text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer shrink-0"
        >
          <Upload size={15} strokeWidth={1.75} aria-hidden="true" />
          <span>
            {isUploadingFile
              ? "Uploading..."
              : storageKey
              ? "Replace file"
              : "Upload file"}
          </span>
        </label>
        <input
          id="digital-file-input"
          type="file"
          accept=".zip,.pdf,.fig,.psd,.ai,.sketch,.html,.mp4,.epub"
          disabled={isUploadingFile}
          onChange={(e) => onDeliverableUpload(e.target.files?.[0])}
          className="sr-only"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="file-type"
            className="text-xs font-semibold text-midnight"
          >
            File Type
          </label>
          <select
            id="file-type"
            value={fileType}
            onChange={(e) => onFileTypeChange(e.target.value as DigitalFileType)}
            className="w-full h-11 px-3.5 rounded-input bg-snow border border-fog text-sm text-midnight focus:outline-none focus:border-iris focus:ring-2 focus:ring-iris"
          >
            {DIGITAL_FILE_TYPES.map((ft) => (
              <option key={ft} value={ft}>
                {ft}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="file-size"
            className="text-xs font-semibold text-midnight"
          >
            File Size
          </label>
          <input
            id="file-size"
            type="text"
            readOnly
            value={
              fileSizeBytes > 0
                ? formatFileSize(fileSizeBytes)
                : "Auto-filled after upload"
            }
            className="w-full h-11 px-3.5 rounded-input bg-chalk border border-fog text-sm text-slate tabular-nums cursor-not-allowed"
          />
        </div>
      </div>

      <div className="bg-chalk border border-fog rounded-input px-4 py-3 flex items-center gap-3">
        <Lock
          size={16}
          strokeWidth={1.75}
          className="text-iris shrink-0"
          aria-hidden="true"
        />
        <p className="text-xs text-midnight">
          Your file is stored privately and only verified buyers can download
          it.
        </p>
      </div>
    </section>
  );
}