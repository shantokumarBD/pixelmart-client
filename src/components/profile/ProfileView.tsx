"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  Check,
  CheckCircle2,
  Info,
  Lock,
  Phone,
  ShieldCheck,
  ShoppingBag,
  Store,
  User,
} from "lucide-react";
import { updateMyProfile, type ProfileUser } from "@/actions/profile";
import { ProfilePhotoField } from "@/components/forms/ProfilePhotoField";
import { useToast } from "@/components/shared/ToastProvider";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { UserRole } from "@/constants/domain";
import { formatDate } from "@/lib/format";
import Image from "next/image";

const ROLE_STYLES: Record<UserRole, { label: string; badgeClass: string }> = {
  BUYER: { label: "Buyer", badgeClass: "bg-sky border-fog text-midnight" },
  SELLER: { label: "Seller", badgeClass: "bg-volt border-fog text-on-volt" },
  ADMIN: {
    label: "Admin",
    badgeClass: "bg-midnight border-midnight text-snow",
  },
};

function RoleIcon({ role }: { role: UserRole }) {
  if (role === "ADMIN") {
    return <ShieldCheck size={15} strokeWidth={1.75} aria-hidden="true" />;
  }
  if (role === "SELLER") {
    return <Store size={15} strokeWidth={1.75} aria-hidden="true" />;
  }
  return <ShoppingBag size={15} strokeWidth={1.75} aria-hidden="true" />;
}

export function ProfileView({ initialProfile }: { initialProfile: ProfileUser }) {
  const router = useRouter();
  const { showToast } = useToast();

  const [profile, setProfile] = useState<ProfileUser>(initialProfile);
  const [isSaving, setIsSaving] = useState(false);
  const [savedBadge, setSavedBadge] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [bioLength, setBioLength] = useState(initialProfile.bio?.length ?? 0);
  const [failedAvatarUrl, setFailedAvatarUrl] = useState<string | null>(null);

  const roleStyle = ROLE_STYLES[profile.role];
  const showAvatar =
    Boolean(profile.image) && failedAvatarUrl !== profile.image;

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrorMessage("");
    setSavedBadge(false);
    setIsSaving(true);

    const formData = new FormData(e.currentTarget);
    const result = await updateMyProfile(formData);
    setIsSaving(false);

    if (!result.success) {
      setErrorMessage(result.message);
      showToast({
        title: "Could not save changes",
        description: result.message,
        tone: "error",
      });
      return;
    }

    setProfile(result.data);
    setSavedBadge(true);
    showToast({
      title: "Changes saved",
      description: result.message,
      tone: "success",
    });
    router.refresh();
  }

  return (
    <main className="w-full max-w-[1120px] mx-auto px-4 sm:px-6 pt-5 pb-10">
      <div className="flex flex-col lg:flex-row items-start gap-6">
        {/* Left Column */}
        <aside className="w-full lg:w-[320px] shrink-0 flex flex-col gap-5">
          <Card className="p-5 flex flex-col items-center text-center gap-4">
            <div className="w-20 h-20 rounded-full bg-lilac border border-fog overflow-hidden flex items-center justify-center shadow-[0_1px_2px_rgba(11,18,32,0.06)]">
              {showAvatar ? (
                 
                <Image
                  src={profile.image ?? ""}
                  alt={`${profile.name} profile photo`}
                  width={80}
                  height={80}
                  onError={() => setFailedAvatarUrl(profile.image)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <User size={30} strokeWidth={1.75} className="text-iris" aria-hidden="true" />
              )}
            </div>

            <div className="flex flex-col gap-0.5 min-w-0 max-w-full">
              <h1 className="font-h3 text-h3 text-midnight truncate">
                {profile.name}
              </h1>
              <p className="font-body text-body-sm text-slate truncate">
                {profile.email}
              </p>
            </div>

            <div className="flex items-center justify-center gap-2 flex-wrap">
              <span
                className={`inline-flex items-center gap-1.5 min-h-7 px-3 py-0.5 rounded-full border font-label text-label-sm ${roleStyle.badgeClass}`}
              >
                <RoleIcon role={profile.role} />
                <span>{roleStyle.label}</span>
              </span>

              <span
                className={`inline-flex items-center gap-1.5 min-h-7 px-3 py-0.5 rounded-full border border-fog font-label text-label-sm text-midnight ${
                  profile.status === "ACTIVE" ? "bg-mint" : "bg-error-tint"
                }`}
              >
                <span
                  className={`w-2 h-2 rounded-full shrink-0 ${
                    profile.status === "ACTIVE" ? "bg-success" : "bg-error"
                  }`}
                  aria-hidden="true"
                />
                <span>{profile.status === "ACTIVE" ? "Active" : "Blocked"}</span>
              </span>
            </div>

            <div className="w-full pt-3.5 border-t border-fog flex items-center justify-between text-left">
              <span className="font-caption text-caption text-slate">
                Member since
              </span>
              <span className="font-label text-label-sm text-midnight tabular-nums">
                {formatDate(profile.createdAt)}
              </span>
            </div>
          </Card>

          {/* Mint CTA Card for Buyers Only */}
          {profile.role === "BUYER" ? (
            <section
              aria-labelledby="sell-cta-title"
              className="bg-mint border border-fog rounded-card p-5 shadow-[0_1px_2px_rgba(11,18,32,0.04)] flex flex-col gap-3.5"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="w-10 h-10 rounded-input bg-snow border border-fog flex items-center justify-center shrink-0">
                  <Store size={20} strokeWidth={1.75} className="text-midnight" aria-hidden="true" />
                </div>
                <span className="inline-flex items-center min-h-6 px-2.5 py-0.5 rounded-full bg-snow border border-fog font-eyebrow text-eyebrow uppercase text-midnight">
                  90% split
                </span>
              </div>

              <div className="flex flex-col gap-1">
                <h2 id="sell-cta-title" className="font-h3 text-h3 text-midnight">
                  Want to sell your work?
                </h2>
                <p className="font-body text-body-sm text-midnight">
                  Publish UI kits, templates, and digital assets on PixelMart and receive payouts in ৳ BDT.
                </p>
              </div>

              <Link
                href="/become-seller"
                className={buttonVariants({ size: "default", className: "w-full" })}
              >
                <span>Become a Seller</span>
                <ArrowRight size={18} strokeWidth={1.75} aria-hidden="true" />
              </Link>
            </section>
          ) : null}
        </aside>

        {/* Right Column: Edit Form Card */}
        <Card className="flex-1 min-w-0 w-full sm:[--card-spacing:--spacing(6)]">
          <CardHeader className="flex flex-row items-start justify-between gap-4 border-b border-fog pb-3">
            <div className="flex flex-col gap-0.5">
              <CardTitle className="text-h3">Edit profile</CardTitle>
              <CardDescription>
                Manage your public details and contact info.
              </CardDescription>
            </div>

            {savedBadge ? (
              <span
                role="status"
                className="inline-flex items-center gap-1.5 min-h-7 px-3 py-0.5 rounded-full bg-mint border border-fog font-label text-label-sm text-midnight shrink-0"
              >
                <CheckCircle2 size={15} strokeWidth={1.75} className="text-success" aria-hidden="true" />
                <span>Saved</span>
              </span>
            ) : null}
          </CardHeader>

          <CardContent>
            <form onSubmit={handleSubmit} className="flex flex-col gap-3.5" noValidate>
              {errorMessage ? (
                <div
                  role="alert"
                  className="bg-error-tint border border-fog rounded-thumb p-3 flex items-start gap-2.5"
                >
                  <AlertCircle size={18} strokeWidth={1.75} className="text-error shrink-0 mt-0.5" aria-hidden="true" />
                  <p className="font-body text-body-sm text-midnight">{errorMessage}</p>
                </div>
              ) : null}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="profile-name">Name</Label>
                  <Input
                    id="profile-name"
                    name="name"
                    type="text"
                    required
                    disabled={isSaving}
                    defaultValue={profile.name}
                    placeholder="Your full name"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="profile-email">Email</Label>
                  <div className="relative flex items-center">
                    <Input
                      id="profile-email"
                      type="email"
                      value={profile.email}
                      readOnly
                      aria-describedby="email-lock-helper"
                      className="bg-chalk text-slate pr-10 cursor-not-allowed"
                    />
                    <Lock size={16} strokeWidth={1.75} className="text-slate absolute right-3.5 pointer-events-none" aria-hidden="true" />
                  </div>
                  <span id="email-lock-helper" className="font-caption text-caption text-slate">
                    Email cannot be changed
                  </span>
                </div>
              </div>

              <ProfilePhotoField
                name="image"
                initialUrl={profile.image ?? ""}
                disabled={isSaving}
              />

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="profile-phone">Phone</Label>
                <div className="relative flex items-center">
                  <Phone size={16} strokeWidth={1.75} className="text-slate absolute left-3.5 pointer-events-none" aria-hidden="true" />
                  <Input
                    id="profile-phone"
                    name="phone"
                    type="tel"
                    disabled={isSaving}
                    defaultValue={profile.phone ?? ""}
                    placeholder="+880 1XXX-XXXXXX"
                    className="pl-10 tabular-nums"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between gap-2">
                  <Label htmlFor="profile-bio">Bio</Label>
                  <span className="font-caption text-caption text-slate tabular-nums">
                    {bioLength} / 240
                  </span>
                </div>
                <textarea
                  id="profile-bio"
                  name="bio"
                  rows={2}
                  maxLength={240}
                  disabled={isSaving}
                  defaultValue={profile.bio ?? ""}
                  onChange={(e) => setBioLength(e.target.value.length)}
                  placeholder="Tell creators and buyers a little about yourself..."
                  className="w-full p-3 rounded-input bg-snow border border-fog text-body-sm leading-relaxed text-midnight placeholder:text-slate resize-none focus:outline-none focus:border-iris focus:ring-2 focus:ring-iris focus:ring-offset-2 focus:ring-offset-snow disabled:opacity-60"
                />
              </div>

              <div className="pt-3 border-t border-fog flex items-center justify-between gap-3 flex-wrap">
                <p className="font-caption text-caption text-slate inline-flex items-center gap-1.5">
                  <Info size={15} strokeWidth={1.75} className="text-slate shrink-0" aria-hidden="true" />
                  <span>Role and status can only be changed by an admin.</span>
                </p>

                <Button type="submit" disabled={isSaving} className="h-11 px-6">
                  <span>{isSaving ? "Saving..." : "Save changes"}</span>
                  <Check size={17} strokeWidth={1.75} aria-hidden="true" />
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}