"use client";

import { useState, type Dispatch, type FormEvent, type SetStateAction } from "react";
import { useRouter } from "next/navigation";
import { Pause, Play, Plus, Tag, Trash2 } from "lucide-react";
import {
  createAdminCouponAction,
  deleteAdminCouponAction,
  toggleAdminCouponAction,
  type PromoCouponItem,
} from "@/actions/coupons";
import { DataTable, type DataTableColumn } from "@/components/dashboard/DataTable";
import { useToast } from "@/components/shared/ToastProvider";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatDate, formatPaisa } from "@/lib/format";

interface AdminCouponsManagerProps {
  coupons: PromoCouponItem[];
  onCouponsChange: Dispatch<SetStateAction<PromoCouponItem[]>>;
}

function getCouponBadge(
  coupon: PromoCouponItem,
  referenceNowMs: number
): {
  label: string;
  classes: string;
} {
  const isExpired = Boolean(
    coupon.expiresAt && new Date(coupon.expiresAt).getTime() < referenceNowMs
  );

  if (isExpired) {
    return { label: "Expired", classes: "bg-error-tint text-error" };
  }

  if (!coupon.isActive) {
    return { label: "Paused", classes: "bg-fog text-slate" };
  }

  return { label: "Active", classes: "bg-mint text-midnight" };
}

export function AdminCouponsManager({
  coupons,
  onCouponsChange,
}: AdminCouponsManagerProps) {
  const router = useRouter();
  const { showToast } = useToast();
  const [referenceNowMs] = useState(() => Date.now());
  const [isCreating, setIsCreating] = useState(false);
  const [busyCode, setBusyCode] = useState<string | null>(null);

  async function handleCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isCreating) return;

    const form = event.currentTarget;
    const formData = new FormData(form);

    setIsCreating(true);
    const result = await createAdminCouponAction(formData);
    setIsCreating(false);

    if (!result.success) {
      showToast({
        title: "Could not create coupon",
        description: result.message,
        tone: "error",
      });
      return;
    }

    onCouponsChange((prev) => [result.data, ...prev]);
    form.reset();
    router.refresh();
    showToast({
      title: "Coupon created",
      description: result.message,
      tone: "success",
    });
  }

  async function handleToggle(code: string) {
    setBusyCode(code);
    const result = await toggleAdminCouponAction(code);
    setBusyCode(null);

    if (!result.success) {
      showToast({
        title: "Update failed",
        description: result.message,
        tone: "error",
      });
      return;
    }

    onCouponsChange((prev) =>
      prev.map((item) => (item.code === code ? result.data : item))
    );
    router.refresh();
    showToast({
      title: "Coupon updated",
      description: result.message,
      tone: "success",
    });
  }

  async function handleDelete(code: string) {
    setBusyCode(code);
    const result = await deleteAdminCouponAction(code);
    setBusyCode(null);

    if (!result.success) {
      showToast({
        title: "Delete failed",
        description: result.message,
        tone: "error",
      });
      return;
    }

    onCouponsChange((prev) => prev.filter((item) => item.code !== code));
    router.refresh();
    showToast({
      title: "Coupon deleted",
      description: result.message,
      tone: "success",
    });
  }

  const columns: DataTableColumn<PromoCouponItem>[] = [
    {
      key: "code",
      header: "Coupon",
      cell: (row) => (
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-volt/35 border border-midnight/15 font-mono text-xs font-bold text-midnight">
            <Tag size={12} strokeWidth={2} aria-hidden="true" />
            {row.code}
          </span>
          <span className="text-sm font-bold text-midnight tabular-nums">
            -{row.discountPercent}%
          </span>
        </div>
      ),
    },
    {
      key: "rules",
      header: "Limits",
      cell: (row) => (
        <div className="flex flex-col text-xs text-slate tabular-nums">
          <span>
            Min order: {row.minSubtotal > 0 ? formatPaisa(row.minSubtotal) : "Any"}
          </span>
          <span>
            Cap:{" "}
            {row.maxDiscountAmount
              ? formatPaisa(row.maxDiscountAmount)
              : "None"}
          </span>
        </div>
      ),
    },
    {
      key: "usage",
      header: "Used",
      cell: (row) => (
        <span className="text-sm font-semibold text-midnight tabular-nums">
          {row.usedCount} / {row.maxUses ?? "∞"}
        </span>
      ),
    },
    {
      key: "expires",
      header: "Expires",
      cell: (row) => (
        <span className="text-xs text-slate tabular-nums">
          {row.expiresAt ? formatDate(row.expiresAt) : "No expiry"}
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      cell: (row) => {
        const badge = getCouponBadge(row, referenceNowMs);
        return (
          <span
            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${badge.classes}`}
          >
            {badge.label}
          </span>
        );
      },
    },
    {
      key: "actions",
      header: "Actions",
      align: "right",
      cell: (row) => {
        const isBusy = busyCode === row.code;
        return (
          <div className="inline-flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isBusy}
              onClick={() => handleToggle(row.code)}
            >
              {row.isActive ? (
                <>
                  <Pause size={13} strokeWidth={1.75} aria-hidden="true" />
                  <span>Pause</span>
                </>
              ) : (
                <>
                  <Play size={13} strokeWidth={1.75} aria-hidden="true" />
                  <span>Activate</span>
                </>
              )}
            </Button>
            <Button
              type="button"
              variant="outline"
              size="icon-sm"
              aria-label={`Delete coupon ${row.code}`}
              disabled={isBusy}
              onClick={() => handleDelete(row.code)}
              className="text-error border-error/30 hover:bg-error-tint"
            >
              <Trash2 size={14} strokeWidth={1.75} aria-hidden="true" />
            </Button>
          </div>
        );
      },
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <Card className="p-5 sm:p-6 flex flex-col gap-4">
        <div className="flex flex-col gap-1">
          <h2 className="font-heading text-h3 text-midnight">
            Create Promo Coupon
          </h2>
          <p className="text-sm text-slate">
            Create discount codes that buyers can apply at Stripe checkout.
          </p>
        </div>

        <form
          onSubmit={handleCreate}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
        >
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="coupon-code">Coupon Code</Label>
            <Input
              id="coupon-code"
              name="code"
              required
              minLength={3}
              maxLength={24}
              placeholder="SAVE20"
              className="bg-chalk uppercase"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="coupon-percent">Discount % (1–80)</Label>
            <Input
              id="coupon-percent"
              name="discountPercent"
              type="number"
              required
              min={1}
              max={80}
              placeholder="20"
              className="bg-chalk"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="coupon-min-order">Min Order ৳ (Optional)</Label>
            <Input
              id="coupon-min-order"
              name="minOrderBdt"
              type="number"
              min={0}
              placeholder="500"
              className="bg-chalk"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="coupon-max-discount">
              Max Discount ৳ (Optional)
            </Label>
            <Input
              id="coupon-max-discount"
              name="maxDiscountBdt"
              type="number"
              min={1}
              placeholder="400"
              className="bg-chalk"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="coupon-max-uses">Max Uses (Optional)</Label>
            <Input
              id="coupon-max-uses"
              name="maxUses"
              type="number"
              min={1}
              placeholder="50"
              className="bg-chalk"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="coupon-expires">Expiry Date (Optional)</Label>
            <Input
              id="coupon-expires"
              name="expiresAt"
              type="date"
              className="bg-chalk"
            />
          </div>

          <div className="sm:col-span-2 lg:col-span-3 flex justify-end">
            <Button type="submit" disabled={isCreating}>
              <Plus size={16} strokeWidth={1.75} aria-hidden="true" />
              <span>{isCreating ? "Creating..." : "Create Coupon"}</span>
            </Button>
          </div>
        </form>
      </Card>

      <DataTable
        rows={coupons}
        columns={columns}
        getRowId={(row) => row.code}
        emptyTitle="No promo coupons yet"
        emptyDescription="Create your first promo code above to offer checkout discounts."
        renderMobileCard={(row) => {
          const badge = getCouponBadge(row, referenceNowMs);
          const isBusy = busyCode === row.code;
          return (
            <article className="bg-chalk/40 border border-fog rounded-thumb p-4 flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-volt/35 border border-midnight/15 font-mono text-xs font-bold text-midnight">
                  {row.code} · -{row.discountPercent}%
                </span>
                <span
                  className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${badge.classes}`}
                >
                  {badge.label}
                </span>
              </div>

              <div className="flex items-center justify-between text-xs text-slate tabular-nums">
                <span>
                  Used: {row.usedCount} / {row.maxUses ?? "∞"}
                </span>
                <span>
                  {row.expiresAt ? formatDate(row.expiresAt) : "No expiry"}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={isBusy}
                  onClick={() => handleToggle(row.code)}
                  className="flex-1"
                >
                  {row.isActive ? "Pause" : "Activate"}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={isBusy}
                  onClick={() => handleDelete(row.code)}
                  className="text-error border-error/30"
                >
                  Delete
                </Button>
              </div>
            </article>
          );
        }}
      />
    </div>
  );
}