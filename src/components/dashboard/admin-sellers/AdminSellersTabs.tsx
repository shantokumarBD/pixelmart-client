"use client";

import { useMemo, useState } from "react";
import { BadgeCheck, Store } from "lucide-react";
import type {
  SellerApplicantItem,
  SellerVerificationItem,
} from "@/actions/adminSellers";
import { AdminSellerApplicationsView } from "@/components/dashboard/AdminSellerApplicationsView";
import { AdminVerificationQueue } from "@/components/dashboard/admin-sellers/AdminVerificationQueue";
import { Button } from "@/components/ui/button";

interface AdminSellersTabsProps {
  initialApplications: SellerApplicantItem[];
  initialVerifications: SellerVerificationItem[];
}

export function AdminSellersTabs({
  initialApplications,
  initialVerifications,
}: AdminSellersTabsProps) {
  const [section, setSection] = useState<"applications" | "verifications">(
    "applications"
  );

  const pendingApplicationsCount = useMemo(
    () =>
      initialApplications.filter(
        (item) => item.sellerApplication?.status === "PENDING"
      ).length,
    [initialApplications]
  );

  const pendingVerificationsCount = useMemo(
    () =>
      initialVerifications.filter(
        (item) => item.sellerVerification?.status === "PENDING"
      ).length,
    [initialVerifications]
  );

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center gap-2">
        <Button
          type="button"
          variant={section === "applications" ? "secondary" : "outline"}
          size="sm"
          onClick={() => setSection("applications")}
        >
          <Store size={15} strokeWidth={1.75} aria-hidden="true" />
          <span>Seller Applications</span>
          <span
            className={`px-2 py-0.5 rounded-full text-[11px] tabular-nums ${
              section === "applications"
                ? "bg-volt text-midnight"
                : "bg-snow border border-fog text-midnight"
            }`}
          >
            {pendingApplicationsCount}
          </span>
        </Button>

        <Button
          type="button"
          variant={section === "verifications" ? "secondary" : "outline"}
          size="sm"
          onClick={() => setSection("verifications")}
        >
          <BadgeCheck size={15} strokeWidth={1.75} aria-hidden="true" />
          <span>Verification Requests</span>
          <span
            className={`px-2 py-0.5 rounded-full text-[11px] tabular-nums ${
              section === "verifications"
                ? "bg-volt text-midnight"
                : "bg-snow border border-fog text-midnight"
            }`}
          >
            {pendingVerificationsCount}
          </span>
        </Button>
      </div>

      {section === "applications" ? (
        <AdminSellerApplicationsView initialApplications={initialApplications} />
      ) : (
        <AdminVerificationQueue initialVerifications={initialVerifications} />
      )}
    </div>
  );
}