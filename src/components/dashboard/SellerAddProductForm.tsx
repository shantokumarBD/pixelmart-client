"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { createSellerProductAction } from "@/actions/sellerProducts";
import { ProductBasicsSection } from "@/components/dashboard/add-product/ProductBasicsSection";
import { ProductDeliverableSection } from "@/components/dashboard/add-product/ProductDeliverableSection";
import { ProductMediaSection } from "@/components/dashboard/add-product/ProductMediaSection";
import { ProductPricingTagsSection } from "@/components/dashboard/add-product/ProductPricingTagsSection";
import { ProductPreviewSidebar } from "@/components/dashboard/ProductPreviewSidebar";
import { useToast } from "@/components/shared/ToastProvider";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ROUTES } from "@/constants/domain";
import { useAsyncAction } from "@/hooks/useAsyncAction";
import { useProductUploads } from "@/hooks/useProductUploads";
import type { CategoryItem } from "@/lib/api/catalog";
import { bdtToPaisa } from "@/lib/format";

interface SellerAddProductFormProps {
  categories: CategoryItem[];
  sellerName: string;
}

export function SellerAddProductForm({
  categories,
  sellerName,
}: SellerAddProductFormProps) {
  const router = useRouter();
  const { showToast } = useToast();
  const { isSubmitting, runAction } = useAsyncAction();
  const uploads = useProductUploads();

  const [title, setTitle] = useState("");
  const [categoryId, setCategoryId] = useState(categories[0]?._id ?? "");
  const [shortDescription, setShortDescription] = useState("");
  const [fullDescription, setFullDescription] = useState("");
  const [priceBdt, setPriceBdt] = useState("100");
  const [discountBdt, setDiscountBdt] = useState("");
  const [tags, setTags] = useState<string[]>([]);

  const selectedCategoryName =
    categories.find((c) => c._id === categoryId)?.name ?? "";

  const parsedPriceBdt = Number(priceBdt);
  const pricePaisa =
    Number.isFinite(parsedPriceBdt) && parsedPriceBdt > 0
      ? bdtToPaisa(parsedPriceBdt)
      : 0;

  const parsedDiscountBdt = Number(discountBdt);
  const discountPricePaisa =
    discountBdt.trim() !== "" &&
    Number.isFinite(parsedDiscountBdt) &&
    parsedDiscountBdt > 0
      ? bdtToPaisa(parsedDiscountBdt)
      : null;

  const discountPercent =
    discountPricePaisa !== null &&
    discountPricePaisa >= 10000 &&
    discountPricePaisa < pricePaisa
      ? Math.round(((pricePaisa - discountPricePaisa) / pricePaisa) * 100)
      : 0;

  function handleAddTag(tag: string) {
    if (tags.includes(tag)) return;
    if (tags.length >= 10) {
      showToast({
        title: "Tag limit reached",
        description: "Maximum 10 tags allowed.",
        tone: "error",
      });
      return;
    }
    setTags((prev) => [...prev, tag]);
  }

  function resetForm() {
    setTitle("");
    setCategoryId(categories[0]?._id ?? "");
    setShortDescription("");
    setFullDescription("");
    setPriceBdt("100");
    setDiscountBdt("");
    setTags([]);
    uploads.resetUploads();
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (isSubmitting || uploads.isUploadingAny) return;

    if (!uploads.thumbnailUrl) {
      showToast({
        title: "Thumbnail required",
        description: "Please upload a cover thumbnail image first.",
        tone: "error",
      });
      return;
    }

    if (!uploads.storageKey || uploads.fileSizeBytes <= 0) {
      showToast({
        title: "Digital file required",
        description: "Please upload your private deliverable file first.",
        tone: "error",
      });
      return;
    }

    if (tags.length === 0) {
      showToast({
        title: "Tags required",
        description: "Please add at least 1 tag (type and press Enter).",
        tone: "error",
      });
      return;
    }

    await runAction(
      () =>
        createSellerProductAction({
          title,
          categoryId,
          shortDescription,
          fullDescription,
          thumbnailUrl: uploads.thumbnailUrl,
          previewUrls: uploads.previewUrls,
          storageKey: uploads.storageKey,
          fileType: uploads.fileType,
          fileSizeBytes: uploads.fileSizeBytes,
          price: pricePaisa,
          discountPrice: discountPricePaisa,
          tags,
        }),
      {
        successTitle: "Submitted for admin review",
        errorTitle: "Could not submit product",
        onSuccess: () => {
          resetForm();
          router.push(ROUTES.sellerProducts);
        },
      }
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h2 className="font-heading text-h2 text-midnight">
            Publish a digital asset
          </h2>
          <p className="text-sm text-slate">
            Fill in your product details, upload your private asset file, and
            preview your card before submitting.
          </p>
        </div>
        <Link
          href={ROUTES.sellerProducts}
          className={buttonVariants({ variant: "outline", size: "sm" })}
        >
          <ArrowLeft size={16} strokeWidth={1.75} aria-hidden="true" />
          <span>Back to My Products</span>
        </Link>
      </div>

      <form
        onSubmit={handleSubmit}
        className="w-full flex flex-col xl:flex-row gap-6 items-start"
      >
        <div className="w-full flex-1 min-w-0 flex flex-col gap-6">
          <ProductBasicsSection
            categories={categories}
            title={title}
            onTitleChange={setTitle}
            categoryId={categoryId}
            onCategoryChange={setCategoryId}
            shortDescription={shortDescription}
            onShortDescriptionChange={setShortDescription}
            fullDescription={fullDescription}
            onFullDescriptionChange={setFullDescription}
          />

          <ProductMediaSection
            thumbnailUrl={uploads.thumbnailUrl}
            thumbnailName={uploads.thumbnailName}
            previewUrls={uploads.previewUrls}
            isUploadingThumb={uploads.isUploadingThumb}
            isUploadingPreviews={uploads.isUploadingPreviews}
            onThumbnailUpload={uploads.handleThumbnailUpload}
            onRemoveThumbnail={uploads.removeThumbnail}
            onPreviewUpload={uploads.handlePreviewUpload}
            onRemovePreview={uploads.removePreview}
          />

          <ProductDeliverableSection
            storageKey={uploads.storageKey}
            fileName={uploads.fileName}
            fileSizeBytes={uploads.fileSizeBytes}
            fileType={uploads.fileType}
            isUploadingFile={uploads.isUploadingFile}
            onFileTypeChange={uploads.setFileType}
            onDeliverableUpload={uploads.handleDeliverableUpload}
          />

          <ProductPricingTagsSection
            priceBdt={priceBdt}
            onPriceBdtChange={setPriceBdt}
            discountBdt={discountBdt}
            onDiscountBdtChange={setDiscountBdt}
            discountPercent={discountPercent}
            tags={tags}
            onAddTag={handleAddTag}
            onRemoveTag={(tag) =>
              setTags((prev) => prev.filter((t) => t !== tag))
            }
          />

          <Card className="p-0 px-4 sm:px-6 py-4 flex-row flex-wrap items-center justify-between gap-4">
            <span className="text-xs text-slate">
              Admin approval is required before public listing
            </span>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                href={ROUTES.sellerProducts}
                className={buttonVariants({ variant: "outline" })}
              >
                Cancel
              </Link>
              <Button
                type="submit"
                disabled={isSubmitting || uploads.isUploadingAny}
              >
                <span>
                  {isSubmitting ? "Submitting..." : "Submit for review"}
                </span>
                <ArrowRight size={17} strokeWidth={1.75} aria-hidden="true" />
              </Button>
            </div>
          </Card>
        </div>

        <ProductPreviewSidebar
          title={title}
          shortDescription={shortDescription}
          categoryName={selectedCategoryName}
          sellerName={sellerName}
          thumbnailUrl={uploads.thumbnailUrl}
          fileType={uploads.fileType}
          pricePaisa={pricePaisa}
          discountPricePaisa={discountPricePaisa}
          hasFile={Boolean(uploads.storageKey)}
        />
      </form>
    </div>
  );
}