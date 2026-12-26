"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import {
  BadgeCheck,
  Clock,
  ExternalLink,
  Loader2,
  ShieldAlert,
  Upload,
} from "lucide-react";
import {
  submitSellerVerificationAction,
  type SellerVerificationData,
} from "@/actions/sellerApplication";
import { uploadImageToImgbb } from "@/actions/upload";
import { StatusBadge } from "@/components/dashboard/StatusBadge";
import { VerifiedSellerBadge } from "@/components/shared/VerifiedSellerBadge";
import { useToast } from "@/components/shared/ToastProvider";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatDate } from "@/lib/format";

interface SellerVerificationCardProps {
  initialVerification: SellerVerificationData | null;
}

export function SellerVerificationCard({
  initialVerification,
}: SellerVerificationCardProps) {
  const { showToast } = useToast();

  const [verification, setVerification] =
    useState<SellerVerificationData | null>(initialVerification);
  const [documentUrl, setDocumentUrl] = useState(
    initialVerification?.documentUrl ?? ""
  );
  const [note, setNote] = useState(initialVerification?.note ?? "");
  const [isUploading, setIsUploading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const status = verification?.status ?? "NONE";
  const canSubmit = status === "NONE" || status === "REJECTED";

  async function handleImageUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    const formData = new FormData();
    formData.set("image", file);

    const result = await uploadImageToImgbb(formData);
    setIsUploading(false);

    if (!result.success) {
      showToast({
        title: "Upload failed",
        description: result.message,
        tone: "error",
      });
      return;
    }

    setDocumentUrl(result.url);
    showToast({
      title: "Document uploaded",
      description: "Verification proof image URL is ready to submit.",
      tone: "success",
    });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canSubmit || isSubmitting || isUploading) return;

    setIsSubmitting(true);
    const result = await submitSellerVerificationAction({
      documentUrl,
      note,
    });
    setIsSubmitting(false);

    if (!result.success) {
      showToast({
        title: "Submission failed",
        description: result.message,
        tone: "error",
      });
      return;
    }

    setVerification(result.data.sellerVerification);
    showToast({
      title: "Verification submitted",
      description: result.message,
      tone: "success",
    });
  }

  return (
    <Card className="p-4 sm:p-6 flex flex-col gap-5">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-fog pb-4">
        <div className="flex flex-col gap-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-heading text-h3 text-midnight">
              Seller Verification Badge
            </h2>
            <StatusBadge status={status} />
            {status === "APPROVED" ? (
              <VerifiedSellerBadge variant="light" compact />
            ) : null}
          </div>
          <p className="text-sm text-slate">
            Verify your identity or official studio ownership to display a
            Verified Seller badge on your store and creator cards.
          </p>
        </div>

        {verification?.submittedAt ? (
          <span className="text-xs text-slate tabular-nums">
            Submitted {formatDate(verification.submittedAt)}
          </span>
        ) : null}
      </div>

      {status === "APPROVED" ? (
        <div className="rounded-thumb bg-mint/45 border border-fog p-4 flex items-start gap-3">
          <BadgeCheck
            size={20}
            strokeWidth={1.75}
            className="text-iris shrink-0 mt-0.5"
            aria-hidden="true"
          />
          <div className="flex flex-col gap-1 text-sm">
            <p className="font-semibold text-midnight">
              Your store is officially verified.
            </p>
            <p className="text-slate">
              Buyers now see the Verified Seller badge on your public store
              profile and featured creators cards.
            </p>
          </div>
        </div>
      ) : null}

      {status === "PENDING" ? (
        <div className="rounded-thumb bg-amber/10 border border-amber/30 p-4 flex flex-col gap-2">
          <div className="flex items-center gap-2 text-sm font-semibold text-midnight">
            <Clock size={17} strokeWidth={1.75} aria-hidden="true" />
            <span>Verification request is under admin review</span>
          </div>
          <p className="text-xs text-slate">
            Our team is reviewing your submitted document. You will see your
            badge as soon as it is approved.
          </p>
          {verification?.documentUrl ? (
            <a
              href={verification.documentUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-iris hover:underline w-fit mt-1"
            >
              <span>View submitted proof</span>
              <ExternalLink size={13} strokeWidth={1.75} aria-hidden="true" />
            </a>
          ) : null}
        </div>
      ) : null}

      {status === "REJECTED" && verification?.rejectionReason ? (
        <div className="rounded-thumb bg-error-tint/60 border border-error/30 p-4 flex items-start gap-3">
          <ShieldAlert
            size={18}
            strokeWidth={1.75}
            className="text-error shrink-0 mt-0.5"
            aria-hidden="true"
          />
          <div className="flex flex-col gap-1 text-sm">
            <p className="font-semibold text-midnight">
              Previous request was rejected
            </p>
            <p className="text-slate">{verification.rejectionReason}</p>
            <p className="text-xs text-slate">
              Update your proof URL or image below and resubmit.
            </p>
          </div>
        </div>
      ) : null}

      {canSubmit ? (
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="verificationDocumentUrl">
              Verification Proof URL (ID photo, studio domain proof, or link)
            </Label>
            <div className="flex flex-col sm:flex-row gap-2.5">
              <Input
                id="verificationDocumentUrl"
                type="url"
                required
                value={documentUrl}
                onChange={(e) => setDocumentUrl(e.target.value)}
                placeholder="https://... or upload an image"
                className="flex-1 bg-chalk"
              />
              <label className="inline-flex items-center justify-center gap-2 h-10 px-4 rounded-pill border border-fog bg-snow hover:bg-chalk text-sm font-semibold text-midnight cursor-pointer shrink-0 transition-colors">
                {isUploading ? (
                  <Loader2 size={15} className="animate-spin" aria-hidden="true" />
                ) : (
                  <Upload size={15} strokeWidth={1.75} aria-hidden="true" />
                )}
                <span>{isUploading ? "Uploading..." : "Upload Image"}</span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleImageUpload}
                  disabled={isUploading || isSubmitting}
                  className="sr-only"
                />
              </label>
            </div>
            <p className="text-xs text-slate">
              Upload PNG/JPG/WebP up to 5 MB or paste a public HTTPS link.
            </p>
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="verificationNote">Note for Admin (Optional)</Label>
            <textarea
              id="verificationNote"
              rows={3}
              maxLength={400}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Briefly mention your studio website, GitHub/Dribbble profile, or verification document..."
              className="w-full rounded-lg border border-fog bg-chalk px-3 py-2 text-sm text-midnight placeholder:text-slate focus:outline-none focus:ring-2 focus:ring-volt/60"
            />
          </div>

          <div className="flex justify-end">
            <Button
              type="submit"
              disabled={isUploading || isSubmitting || !documentUrl.trim()}
            >
              {isSubmitting
                ? "Submitting..."
                : status === "REJECTED"
                ? "Resubmit Verification"
                : "Request Verification"}
            </Button>
          </div>
        </form>
      ) : null}
    </Card>
  );
}