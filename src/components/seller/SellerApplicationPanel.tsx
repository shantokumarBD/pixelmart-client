"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Info,
  Link2,
  Loader2,
  LockOpen,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";
import {
  submitSellerApplicationAction,
  type MySellerApplicationResponse,
} from "@/actions/sellerApplication";
import { useToast } from "@/components/shared/ToastProvider";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ROUTES } from "@/constants/domain";
import { formatDate } from "@/lib/format";

function FieldError({ message }: { message?: string }) {
  if (!message) return null;

  return (
    <span
      role="alert"
      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-input bg-error-tint font-caption text-caption text-midnight w-fit"
    >
      <span className="w-1.5 h-1.5 rounded-full bg-error shrink-0" aria-hidden="true" />
      {message}
    </span>
  );
}

export function SellerApplicationPanel({
  initialData,
}: {
  initialData: MySellerApplicationResponse | null;
}) {
  const router = useRouter();
  const { showToast } = useToast();

  const [submittedData, setSubmittedData] =
    useState<MySellerApplicationResponse | null>(null);
  const data = submittedData ?? initialData;

  const [isReapplying, setIsReapplying] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");
  const [descLength, setDescLength] = useState(
    initialData?.sellerApplication?.storeDescription?.length ?? 0
  );

  // State 1: Guest visitor
  if (!data) {
    const callback = encodeURIComponent("/become-seller");

    return (
      <div className="flex flex-col gap-4">
        <Card className="p-6 sm:p-8 flex flex-col gap-5">
          <div className="w-14 h-14 rounded-card bg-lilac border border-fog flex items-center justify-center">
            <LockOpen size={24} strokeWidth={1.75} className="text-midnight" aria-hidden="true" />
          </div>

          <div className="flex flex-col gap-2">
            <h2 className="font-h2 text-h2 text-midnight">
              Sign in to apply as a seller
            </h2>
            <p className="font-body text-body-sm text-slate leading-relaxed">
              Log in to your PixelMart account or create a new account to submit your studio application and track review status.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link
              href={`${ROUTES.login}?callbackUrl=${callback}`}
              className={buttonVariants({ size: "default", className: "h-12 px-7" })}
            >
              <span>Login to Continue</span>
              <ArrowRight size={18} strokeWidth={1.75} aria-hidden="true" />
            </Link>

            <Link
              href={`${ROUTES.register}?callbackUrl=${callback}`}
              className={buttonVariants({
                variant: "outline",
                size: "default",
                className: "h-12 px-6",
              })}
            >
              Create Account
            </Link>
          </div>
        </Card>
      </div>
    );
  }

  // State 2: Admin account
  if (data.role === "ADMIN") {
    return (
      <Card className="p-6 sm:p-8 flex flex-col gap-5">
        <div className="rounded-card bg-sky border border-fog p-6 flex flex-col gap-3">
          <div className="inline-flex items-center gap-2">
            <ShieldCheck size={20} strokeWidth={1.75} className="text-midnight" aria-hidden="true" />
            <span className="font-label text-label-md text-midnight">
              Admin Account
            </span>
          </div>
          <h2 className="font-h3 text-h3 text-midnight">
            You manage creator approvals
          </h2>
          <p className="font-body text-body-sm text-midnight">
            Admins review and approve buyer applications from the Admin Dashboard.
          </p>
        </div>

        <Link
          href="/dashboard/admin/sellers"
          className={buttonVariants({ size: "default", className: "w-full h-12" })}
        >
          <span>Open Seller Applications</span>
          <ArrowRight size={18} strokeWidth={1.75} aria-hidden="true" />
        </Link>
      </Card>
    );
  }

  const app = data.sellerApplication ?? {
    storeName: null,
    storeDescription: null,
    portfolioUrl: null,
    status: "NONE" as const,
    rejectionReason: null,
    submittedAt: null,
    reviewedAt: null,
  };

  // State 3: Approved Seller
  if (data.role === "SELLER" || app.status === "APPROVED") {
    return (
      <div className="flex flex-col gap-4">
        <Card className="p-6 sm:p-8 flex flex-col gap-5">
          <div className="rounded-card bg-mint border border-success/30 p-6 flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex items-center gap-2">
                <CheckCircle2 size={20} strokeWidth={1.75} className="text-success" aria-hidden="true" />
                <span className="font-label text-label-md text-midnight">
                  Application Approved
                </span>
              </div>
              {app.reviewedAt ? (
                <span className="font-caption text-caption text-midnight tabular-nums">
                  Approved {formatDate(app.reviewedAt)}
                </span>
              ) : null}
            </div>

            <h2 className="font-h3 text-h3 text-midnight">
              Welcome to PixelMart Creators
            </h2>
            <p className="font-body text-body-sm text-midnight leading-relaxed">
              Your store <strong>{app.storeName || "Creator Store"}</strong> is active. Upload your first digital product and earn 90% on every sale.
            </p>
          </div>

          <Link
            href={ROUTES.sellerDashboard}
            className={buttonVariants({ size: "default", className: "w-full h-12" })}
          >
            <span>Open Seller Dashboard</span>
            <ArrowRight size={18} strokeWidth={1.75} aria-hidden="true" />
          </Link>
        </Card>
      </div>
    );
  }

  // State 4: Pending Review
  if (app.status === "PENDING") {
    return (
      <Card className="p-6 sm:p-8 flex flex-col gap-5">
        <div className="rounded-card bg-butter border border-amber/40 p-6 flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex items-center gap-2.5">
              <span className="relative flex h-3 w-3" aria-hidden="true">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber opacity-75" />
                <span className="relative inline-flex rounded-full h-3 w-3 bg-amber" />
              </span>
              <span className="font-label text-label-md text-midnight">
                Application Pending
              </span>
            </div>
            {app.submittedAt ? (
              <span className="font-caption text-caption text-midnight tabular-nums">
                Submitted {formatDate(app.submittedAt)}
              </span>
            ) : null}
          </div>

          <div className="flex flex-col gap-1.5">
            <h2 className="font-h3 text-h3 text-midnight">
              Your studio is in the review queue
            </h2>
            <p className="font-body text-body-sm text-midnight leading-relaxed">
              We usually review within 24–48 hours. Check back here or in your dashboard for status updates.
            </p>
          </div>
        </div>

        <div className="rounded-input bg-chalk border border-fog p-4 flex items-center justify-between gap-4">
          <div className="flex flex-col gap-0.5 min-w-0">
            <span className="font-caption text-caption text-slate">
              Submitted store
            </span>
            <span className="font-label text-label-md text-midnight truncate">
              {app.storeName}
            </span>
          </div>
          <span className="inline-flex items-center h-7 px-3 rounded-full bg-snow border border-fog font-label text-label-sm text-slate shrink-0">
            Under review
          </span>
        </div>

        <Link
          href="/explore-products"
          className={buttonVariants({
            variant: "outline",
            size: "default",
            className: "w-full h-12",
          })}
        >
          Browse Marketplace
        </Link>
      </Card>
    );
  }

  // State 5: Rejected (unless user clicked Re-apply)
  if (app.status === "REJECTED" && !isReapplying) {
    return (
      <Card className="p-6 sm:p-8 flex flex-col gap-5">
        <div className="rounded-card bg-error-tint border border-error/30 p-6 flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex items-center gap-2">
              <AlertCircle size={20} strokeWidth={1.75} className="text-error" aria-hidden="true" />
              <span className="font-label text-label-md text-midnight">
                Application Not Approved
              </span>
            </div>
            {app.reviewedAt ? (
              <span className="font-caption text-caption text-midnight tabular-nums">
                Reviewed {formatDate(app.reviewedAt)}
              </span>
            ) : null}
          </div>

          <div className="flex flex-col gap-2">
            <h2 className="font-h3 text-h3 text-midnight">
              We need a bit more detail
            </h2>
            <div className="rounded-input bg-snow border border-fog p-4 flex flex-col gap-1">
              <span className="font-eyebrow text-eyebrow uppercase text-slate">
                Admin Reason
              </span>
              <p className="font-body text-body-sm text-midnight leading-relaxed">
                {app.rejectionReason || "Please update your store details and apply again."}
              </p>
            </div>
          </div>
        </div>

        <Button
          type="button"
          onClick={() => setIsReapplying(true)}
          className="w-full h-12"
        >
          <RefreshCw size={18} strokeWidth={1.75} aria-hidden="true" />
          <span>Re-apply</span>
        </Button>
      </Card>
    );
  }

  // State 6: Application Form (NONE or Re-applying)
  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFormError("");
    setFieldErrors({});
    setIsSubmitting(true);

    const formData = new FormData(e.currentTarget);
    const result = await submitSellerApplicationAction(formData);
    setIsSubmitting(false);

    if (!result.success) {
      setFieldErrors(result.fieldErrors ?? {});
      setFormError(result.message);
      showToast({
        title: "Could not submit application",
        description: result.message,
        tone: "error",
      });
      return;
    }

    setSubmittedData(result.data);
    setIsReapplying(false);
    showToast({
      title: "Application received",
      description: "Our team will review your store within 24–48 hours.",
      tone: "success",
    });
    router.refresh();
  }

  return (
    <div className="flex flex-col gap-4">
      <Card className="p-6 sm:p-8 flex flex-col gap-5">
        <div className="flex flex-col gap-1">
          <h2 className="font-h2 text-h2 text-midnight">Creator application</h2>
          <p className="font-body text-body-sm text-slate">
            Complete your store profile below to request seller access.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
          {formError && Object.keys(fieldErrors).length === 0 ? (
            <div
              role="alert"
              className="bg-error-tint border border-fog rounded-thumb p-3.5 flex items-start gap-2.5"
            >
              <AlertCircle size={18} strokeWidth={1.75} className="text-error shrink-0 mt-0.5" aria-hidden="true" />
              <p className="font-body text-body-sm text-midnight">{formError}</p>
            </div>
          ) : null}

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="store-name">Store Name</Label>
            <Input
              id="store-name"
              name="storeName"
              type="text"
              required
              disabled={isSubmitting}
              defaultValue={app.storeName ?? ""}
              aria-invalid={fieldErrors.storeName ? true : undefined}
              placeholder="e.g. Dhaka Pixel Studio"
            />
            <FieldError message={fieldErrors.storeName} />
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-2">
              <Label htmlFor="store-description">Store Description</Label>
              <span className="font-caption text-caption text-slate tabular-nums">
                {descLength} / 300
              </span>
            </div>
            <textarea
              id="store-description"
              name="storeDescription"
              rows={3}
              maxLength={300}
              required
              disabled={isSubmitting}
              defaultValue={app.storeDescription ?? ""}
              onChange={(e) => setDescLength(e.target.value.length)}
              aria-invalid={fieldErrors.storeDescription ? true : undefined}
              placeholder="Describe the digital products you craft and who your work is built for."
              className="w-full p-3.5 rounded-input bg-snow border border-fog text-body-sm text-midnight placeholder:text-slate resize-none focus:outline-none focus:border-iris focus:ring-2 focus:ring-iris focus:ring-offset-2 focus:ring-offset-snow disabled:opacity-60 aria-invalid:border-error"
            />
            <FieldError message={fieldErrors.storeDescription} />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="portfolio-url">
              Portfolio link <span className="text-slate font-normal">(optional)</span>
            </Label>
            <div className="relative flex items-center">
              <Link2 size={18} strokeWidth={1.75} className="text-slate absolute left-3.5 pointer-events-none" aria-hidden="true" />
              <Input
                id="portfolio-url"
                name="portfolioUrl"
                type="url"
                disabled={isSubmitting}
                defaultValue={app.portfolioUrl ?? ""}
                aria-invalid={fieldErrors.portfolioUrl ? true : undefined}
                placeholder="https://dribbble.com/yourstudio"
                className="pl-10"
              />
            </div>
            <FieldError message={fieldErrors.portfolioUrl} />
          </div>

          <div className="flex flex-col gap-1.5 pt-1">
            <label className="flex items-start gap-3 cursor-pointer select-none">
              <input
                name="acceptTerms"
                type="checkbox"
                disabled={isSubmitting}
                className="mt-0.5 w-5 h-5 rounded border-fog text-iris focus:ring-iris"
              />
              <span className="font-body text-body-sm text-midnight leading-snug">
                I accept the{" "}
                <Link href="/terms" className="text-iris font-medium hover:underline">
                  seller terms
                </Link>
              </span>
            </label>
            <FieldError message={fieldErrors.acceptTerms} />
          </div>

          <Button type="submit" disabled={isSubmitting} className="w-full h-12 mt-1">
            {isSubmitting ? (
              <>
                <Loader2 size={18} strokeWidth={1.75} className="animate-spin" aria-hidden="true" />
                <span>Submitting application...</span>
              </>
            ) : (
              <>
                <span>Submit Application</span>
                <ArrowRight size={18} strokeWidth={1.75} aria-hidden="true" />
              </>
            )}
          </Button>
        </form>
      </Card>

      <div className="px-2 flex items-start gap-2 text-slate">
        <Info size={16} strokeWidth={1.75} className="text-slate mt-0.5 shrink-0" aria-hidden="true" />
        <p className="font-caption text-caption text-slate leading-relaxed">
          You keep full access to all digital files you previously purchased.
        </p>
      </div>
    </div>
  );
}