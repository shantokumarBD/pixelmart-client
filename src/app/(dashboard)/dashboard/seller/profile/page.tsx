import { Suspense } from "react";
import Link from "next/link";
import { fetchPublicSellerAction } from "@/actions/analytics";
import { fetchMyProfile } from "@/actions/profile";
import { fetchMySellerApplication } from "@/actions/sellerApplication";
import { SellerPublicPreviewCard } from "@/components/dashboard/seller-profile/SellerPublicPreviewCard";
import { SellerVerificationCard } from "@/components/dashboard/seller-profile/SellerVerificationCard";
import { ProfileView } from "@/components/profile/ProfileView";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ROUTES } from "@/constants/domain";
import { requireRole } from "@/lib/auth/session";

async function SellerProfileLoader() {
  const session = await requireRole("SELLER");
  const [profile, applicationData, publicProfile] = await Promise.all([
    fetchMyProfile(),
    fetchMySellerApplication(),
    fetchPublicSellerAction(session.user.id),
  ]);

  if (!profile) {
    return (
      <Card className="p-8 text-center items-center gap-3">
        <h2 className="font-heading text-h3 text-midnight">
          Could not load your profile
        </h2>
        <p className="text-sm text-slate max-w-md">
          Make sure the PixelMart server is running and try again.
        </p>
        <Link
          href={ROUTES.sellerDashboard}
          className={buttonVariants({ variant: "outline", size: "default" })}
        >
          Back to Overview
        </Link>
      </Card>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <ProfileView initialProfile={profile} />
      <SellerVerificationCard
        initialVerification={applicationData?.sellerVerification ?? null}
      />
      {publicProfile ? (
        <SellerPublicPreviewCard publicProfile={publicProfile} />
      ) : null}
    </div>
  );
}

export default function SellerProfilePage() {
  return (
    <Suspense
      fallback={
        <div className="flex flex-col gap-6">
          <div className="h-24 rounded-card bg-snow border border-fog animate-pulse" />
          <div className="h-80 rounded-card bg-snow border border-fog animate-pulse" />
        </div>
      }
    >
      <SellerProfileLoader />
    </Suspense>
  );
}