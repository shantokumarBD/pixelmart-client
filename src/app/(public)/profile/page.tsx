import { Suspense } from "react";
import Link from "next/link";
import { fetchMyProfile } from "@/actions/profile";
import { ProfileView } from "@/components/profile/ProfileView";
import { buttonVariants } from "@/components/ui/button";
import { ROUTES } from "@/constants/domain";
import { requireAuth } from "@/lib/auth/session";

async function ProfileLoader() {
  await requireAuth(ROUTES.profile);
  const profile = await fetchMyProfile();

  if (!profile) {
    return (
      <main className="flex-1 px-6 py-16 flex flex-col items-center justify-center text-center gap-3">
        <h1 className="font-h2 text-h2 text-midnight">
          Could not load your profile
        </h1>
        <p className="font-body text-body-sm text-slate max-w-md">
          Make sure the PixelMart server is running and try again.
        </p>
        <Link href={ROUTES.home} className={buttonVariants({ variant: "outline" })}>
          Back to Home
        </Link>
      </main>
    );
  }

  return <ProfileView initialProfile={profile} />;
}

export default function ProfilePage() {
  return (
    <Suspense
      fallback={
        <main className="w-full max-w-[1120px] mx-auto px-4 sm:px-6 pt-8 pb-16">
          <div className="h-24 rounded-card bg-snow border border-fog animate-pulse mb-8" />
          <div className="h-80 rounded-card bg-snow border border-fog animate-pulse" />
        </main>
      }
    >
      <ProfileLoader />
    </Suspense>
  );
}