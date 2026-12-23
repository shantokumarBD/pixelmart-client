"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertCircle, ArrowRight } from "lucide-react";
import { PasswordInput } from "@/components/forms/PasswordInput";
import { ProfilePhotoField } from "@/components/forms/ProfilePhotoField";
import { useToast } from "@/components/shared/ToastProvider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ROUTES } from "@/constants/domain";
import { authClient } from "@/lib/auth/auth-client";
import { registerSchema } from "@/validations/auth";
import { GoogleAuthButton } from "@/lib/auth/GoogleAuthButton";

function getSafeRedirect(param: string | null): string | null {
  if (!param) return null;
  if (!param.startsWith("/") || param.startsWith("//") || param.includes("://")) {
    return null;
  }
  return param;
}

export function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { showToast } = useToast();

  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const safeRedirect = getSafeRedirect(
    searchParams.get("callbackUrl") ||
      searchParams.get("redirect") ||
      searchParams.get("returnUrl")
  );

  const loginHref = safeRedirect
    ? `${ROUTES.login}?callbackUrl=${encodeURIComponent(safeRedirect)}`
    : ROUTES.login;

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrorMessage("");

    const formData = new FormData(e.currentTarget);
    const rawData = {
      name: String(formData.get("name") || "").trim(),
      email: String(formData.get("email") || "").trim().toLowerCase(),
      image: String(formData.get("image") || "").trim(),
      password: String(formData.get("password") || ""),
    };
    const confirmPassword = String(formData.get("confirmPassword") || "");

    const validation = registerSchema.safeParse(rawData);
    if (!validation.success) {
      const message =
        validation.error.issues[0]?.message ?? "Please check your registration details";
      setErrorMessage(message);
      showToast({ title: "Invalid input", description: message, tone: "error" });
      return;
    }

    if (validation.data.password !== confirmPassword) {
      const mismatchMsg = "Passwords do not match";
      setErrorMessage(mismatchMsg);
      showToast({ title: "Invalid input", description: mismatchMsg, tone: "error" });
      return;
    }

    setIsLoading(true);

    try {
      const { error } = await authClient.signUp.email({
        name: validation.data.name,
        email: validation.data.email,
        password: validation.data.password,
        image: validation.data.image || undefined,
      });

      if (error) {
        const message = error.message ?? "Could not create account";
        setErrorMessage(message);
        showToast({
          title: "Registration failed",
          description: message,
          tone: "error",
        });
        setIsLoading(false);
        return;
      }

      await authClient.signOut();

      showToast({
        title: "Account created. Please log in.",
        description: "Sign in to access your PixelMart library.",
        tone: "success",
      });

      router.push(loginHref);
    } catch {
      const fallbackMsg = "Something went wrong. Please try again.";
      setErrorMessage(fallbackMsg);
      showToast({
        title: "Registration error",
        description: fallbackMsg,
        tone: "error",
      });
      setIsLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3" noValidate>
      {errorMessage ? (
        <div
          role="alert"
          className="bg-error-tint border border-fog rounded-thumb p-3 flex items-start gap-2.5"
        >
          <AlertCircle
            size={18}
            strokeWidth={1.75}
            className="text-error shrink-0 mt-0.5"
            aria-hidden="true"
          />
          <p className="font-body text-body-sm text-midnight">{errorMessage}</p>
        </div>
      ) : null}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="register-name">Name</Label>
          <Input
            id="register-name"
            name="name"
            type="text"
            autoComplete="name"
            required
            disabled={isLoading}
            placeholder="Tariq Hasan"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="register-email">Email</Label>
          <Input
            id="register-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            disabled={isLoading}
            placeholder="you@studio.com"
          />
        </div>
      </div>

      <ProfilePhotoField name="image" disabled={isLoading} />

      <PasswordInput
        id="register-password"
        name="password"
        label="Password"
        autoComplete="new-password"
        placeholder="Create a strong password"
        disabled={isLoading}
        showStrength
      />

      <PasswordInput
        id="register-confirm-password"
        name="confirmPassword"
        label="Confirm password"
        autoComplete="new-password"
        placeholder="Re-enter your password"
        disabled={isLoading}
      />

      <Button type="submit" disabled={isLoading} className="w-full h-12 mt-1">
        <span>{isLoading ? "Creating account..." : "Create Account"}</span>
        <ArrowRight size={18} strokeWidth={1.75} aria-hidden="true" />
      </Button>

      <div className="flex items-center gap-3 pt-0.5" role="separator" aria-label="or">
        <div className="h-px flex-1 bg-fog" />
        <span className="font-caption text-caption text-slate">or</span>
        <div className="h-px flex-1 bg-fog" />
      </div>

      <GoogleAuthButton
        callbackUrl={safeRedirect}
        disabled={isLoading}
        label="Sign up with Google"
      />

      <p className="text-center font-body text-body-sm text-slate">
        Already have an account?{" "}
        <Link href={loginHref} className="text-iris font-semibold hover:underline">
          Login
        </Link>
      </p>
    </form>
  );
}