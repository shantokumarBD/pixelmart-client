"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import Image from "next/image";
import { Info, Loader2, Upload, X } from "lucide-react";
import type {
  SellerProductItem,
  UpdateSellerProductInput,
} from "@/actions/sellerProducts";
import { uploadImageToImgbb } from "@/actions/upload";
import { useToast } from "@/components/shared/ToastProvider";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { DIGITAL_FILE_TYPES, type DigitalFileType } from "@/constants/domain";
import { useEscapeKey } from "@/hooks/useEscapeKey";
import type { CategoryItem } from "@/lib/api/catalog";
import { bdtToPaisa } from "@/lib/format";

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

interface SellerProductEditModalProps {
  product: SellerProductItem;
  categories: CategoryItem[];
  isSubmitting: boolean;
  onClose: () => void;
  onSave: (input: UpdateSellerProductInput) => Promise<boolean>;
}

export function SellerProductEditModal({
  product,
  categories,
  isSubmitting,
  onClose,
  onSave,
}: SellerProductEditModalProps) {
  useEscapeKey(true, onClose);
  const { showToast } = useToast();

  const [title, setTitle] = useState(product.title);
  const [categoryId, setCategoryId] = useState(product.categoryId);
  const [fileType, setFileType] = useState<DigitalFileType>(product.fileType);
  const [priceBdt, setPriceBdt] = useState(String(product.price / 100));
  const [discountBdt, setDiscountBdt] = useState(
    product.discountPrice ? String(product.discountPrice / 100) : ""
  );
  const [thumbnailUrl, setThumbnailUrl] = useState(product.thumbnailUrl);
  const [previewFailed, setPreviewFailed] = useState(false);
  const [shortDescription, setShortDescription] = useState(
    product.shortDescription
  );
  const [fullDescription, setFullDescription] = useState(
    product.fullDescription
  );
  const [tagsInput, setTagsInput] = useState(product.tags.join(", "));
  const [isUploadingThumb, setIsUploadingThumb] = useState(false);

  async function handleThumbnailUpload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploadingThumb(true);
    const formData = new FormData();
    formData.set("image", file);
    const result = await uploadImageToImgbb(formData);
    setIsUploadingThumb(false);

    if (!result.success) {
      showToast({
        title: "Upload failed",
        description: result.message,
        tone: "error",
      });
      return;
    }

    setPreviewFailed(false);
    setThumbnailUrl(result.url);
    showToast({
      title: "Thumbnail uploaded",
      description: "Preview image updated.",
      tone: "success",
    });
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (isSubmitting || isUploadingThumb) return;

    const trimmedThumb = thumbnailUrl.trim();
    if (!isSupportedImageUrl(trimmedThumb)) {
      showToast({
        title: "Unsupported image host",
        description:
          "Use the Upload button or paste a Cloudinary, ImgBB, Unsplash, GitHub, or Imgur HTTPS URL.",
        tone: "error",
      });
      return;
    }

    const tags = tagsInput
      .split(",")
      .map((t) => t.trim().toLowerCase())
      .filter(Boolean)
      .slice(0, 10);

    const regularPrice = bdtToPaisa(Number(priceBdt));
    const trimmedDiscount = discountBdt.trim();
    const discountPrice =
      trimmedDiscount.length > 0 ? bdtToPaisa(Number(trimmedDiscount)) : null;

    await onSave({
      title: title.trim(),
      categoryId,
      shortDescription: shortDescription.trim(),
      fullDescription: fullDescription.trim(),
      thumbnailUrl: trimmedThumb,
      fileType,
      price: regularPrice,
      discountPrice,
      tags,
    });
  }

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-midnight/50 flex items-center justify-center p-4"
    >
      <Card
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-product-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl p-0 gap-0 shadow-[0_24px_48px_-12px_rgba(11,18,32,0.28)] max-h-[90dvh] flex flex-col overflow-hidden"
      >
        <div className="p-4 sm:p-6 border-b border-fog flex items-center justify-between gap-3 shrink-0">
          <div className="min-w-0">
            <h2
              id="edit-product-modal-title"
              className="font-heading text-h3 text-midnight"
            >
              Edit Product Listing
            </h2>
            <p className="text-xs text-slate">
              Update details or fix rejected product fields
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            size="icon-sm"
            aria-label="Close edit modal"
            onClick={onClose}
            className="bg-chalk hover:bg-fog shrink-0"
          >
            <X size={18} strokeWidth={1.75} aria-hidden="true" />
          </Button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex flex-col flex-1 overflow-hidden"
        >
          <div className="p-4 sm:p-6 flex flex-col gap-4 overflow-y-auto flex-1">
            <div className="rounded-input bg-butter/40 border border-amber/40 px-3.5 py-2.5 flex items-start gap-2 text-xs text-midnight">
              <Info
                size={15}
                strokeWidth={1.75}
                className="shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <span>
                Changing title, category, price, discount price, or file type
                resets this product to Pending for admin re-approval.
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2 flex flex-col gap-1.5">
                <Label htmlFor="edit-title">Product Title</Label>
                <Input
                  id="edit-title"
                  required
                  minLength={3}
                  maxLength={120}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="bg-chalk"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="edit-category">Category</Label>
                <select
                  id="edit-category"
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="h-10 px-3 rounded-input bg-chalk border border-fog text-sm text-midnight focus:outline-none focus:ring-2 focus:ring-volt/60"
                >
                  {categories.map((cat) => (
                    <option key={cat._id} value={cat._id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="edit-filetype">File Type</Label>
                <select
                  id="edit-filetype"
                  value={fileType}
                  onChange={(e) =>
                    setFileType(e.target.value as DigitalFileType)
                  }
                  className="h-10 px-3 rounded-input bg-chalk border border-fog text-sm text-midnight focus:outline-none focus:ring-2 focus:ring-volt/60"
                >
                  {DIGITAL_FILE_TYPES.map((ft) => (
                    <option key={ft} value={ft}>
                      {ft}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="edit-price">Regular Price (৳ BDT)</Label>
                <Input
                  id="edit-price"
                  type="number"
                  required
                  min={100}
                  step="any"
                  value={priceBdt}
                  onChange={(e) => setPriceBdt(e.target.value)}
                  className="bg-chalk"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="edit-discount">
                  Discount Price (৳ Optional)
                </Label>
                <Input
                  id="edit-discount"
                  type="number"
                  min={100}
                  step="any"
                  value={discountBdt}
                  onChange={(e) => setDiscountBdt(e.target.value)}
                  placeholder="Leave blank for none"
                  className="bg-chalk"
                />
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="edit-thumb">Thumbnail Image URL</Label>
              <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 sm:gap-3">
                {thumbnailUrl && !previewFailed ? (
                  <div className="w-14 h-10 rounded-thumb border border-fog overflow-hidden shrink-0 bg-chalk">
                    <Image
                      src={thumbnailUrl}
                      alt={title || "Thumbnail preview"}
                      width={56}
                      height={40}
                      unoptimized
                      onError={() => setPreviewFailed(true)}
                      className="w-full h-full object-cover"
                    />
                  </div>
                ) : null}
                <Input
                  id="edit-thumb"
                  type="url"
                  required
                  value={thumbnailUrl}
                  onChange={(e) => {
                    setPreviewFailed(false);
                    setThumbnailUrl(e.target.value);
                  }}
                  className="flex-1 min-w-[170px] bg-chalk"
                />
                <label className="inline-flex items-center justify-center gap-1.5 h-10 px-3.5 rounded-pill border border-fog bg-snow hover:bg-chalk text-xs font-semibold text-midnight cursor-pointer shrink-0">
                  {isUploadingThumb ? (
                    <Loader2 size={14} className="animate-spin" aria-hidden="true" />
                  ) : (
                    <Upload size={14} strokeWidth={1.75} aria-hidden="true" />
                  )}
                  <span>{isUploadingThumb ? "Uploading..." : "Upload"}</span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    disabled={isUploadingThumb || isSubmitting}
                    onChange={handleThumbnailUpload}
                    className="sr-only"
                  />
                </label>
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="edit-short-desc">Short Description</Label>
              <Input
                id="edit-short-desc"
                required
                minLength={10}
                maxLength={240}
                value={shortDescription}
                onChange={(e) => setShortDescription(e.target.value)}
                className="bg-chalk"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="edit-full-desc">Full Description</Label>
              <textarea
                id="edit-full-desc"
                required
                rows={4}
                minLength={20}
                maxLength={5000}
                value={fullDescription}
                onChange={(e) => setFullDescription(e.target.value)}
                className="w-full rounded-lg border border-fog bg-chalk px-3 py-2 text-sm text-midnight focus:outline-none focus:ring-2 focus:ring-volt/60"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="edit-tags">Tags (comma separated, 1–10)</Label>
              <Input
                id="edit-tags"
                required
                value={tagsInput}
                onChange={(e) => setTagsInput(e.target.value)}
                placeholder="saas, dashboard, figma, nextjs"
                className="bg-chalk"
              />
            </div>
          </div>

          <div className="p-4 sm:p-6 border-t border-fog bg-chalk/60 flex items-center justify-end gap-2.5 shrink-0">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting || isUploadingThumb}
            >
              {isSubmitting ? "Saving..." : "Save Changes"}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}