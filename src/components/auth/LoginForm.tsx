"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertCircle, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PasswordInput } from "@/components/forms/PasswordInput";
import { useToast } from "@/components/shared/ToastProvider";
import { ROUTES } from "@/constants/domain";
import { authClient } from "@/lib/auth/auth-client";
import { loginSchema } from "@/validations/auth";

function getSafeRedirect(param: string | null): string | null {
  if (!param) return null;
  if (!param.startsWith("/") || param.startsWith("//") || param.includes("://")) {
    return null;
  }
  return param;
}

function getDashboardRoute(role?: string): string {
  if (role === "ADMIN") return ROUTES.adminDashboard;
  if (role === "SELLER") return ROUTES.sellerDashboard;
  return ROUTES.buyerDashboard;
}

export function LoginForm() {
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

  const registerHref = safeRedirect
    ? `${ROUTES.register}?callbackUrl=${encodeURIComponent(safeRedirect)}`
    : ROUTES.register;

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrorMessage("");

    const formData = new FormData(e.currentTarget);
    const rawData = {
      email: String(formData.get("email") || "").trim().toLowerCase(),
      password: String(formData.get("password") || ""),
    };

    const validation = loginSchema.safeParse(rawData);
    if (!validation.success) {
      const message =
        validation.error.issues[0]?.message ?? "Please enter valid credentials";
      setErrorMessage(message);
      showToast({ title: "Invalid input", description: message, tone: "error" });
      return;
    }

    setIsLoading(true);

    try {
      const { data, error } = await authClient.signIn.email({
        email: validation.data.email,
        password: validation.data.password,
      });

      if (error || !data?.user) {
        const message = error?.message ?? "Invalid email or password";
        setErrorMessage(message);
        showToast({ title: "Login failed", description: message, tone: "error" });
        setIsLoading(false);
        return;
      }

      const user = data.user as {
        name?: string;
        role?: string;
        status?: string;
      };

      if (user.status === "BLOCKED") {
        await authClient.signOut();
        const blockedMsg = "Your account is blocked. Please contact support.";
        setErrorMessage(blockedMsg);
        showToast({
          title: "Account blocked",
          description: blockedMsg,
          tone: "error",
        });
        setIsLoading(false);
        return;
      }

      showToast({
        title: `Welcome back, ${user.name || "Creator"}!`,
        description: "You are now logged in.",
        tone: "success",
      });

      const destination = safeRedirect ?? getDashboardRoute(user.role);
      router.push(destination);
      router.refresh();
    } catch {
      const fallbackMsg = "Something went wrong. Please try again.";
      setErrorMessage(fallbackMsg);
      showToast({
        title: "Login error",
        description: fallbackMsg,
        tone: "error",
      });
      setIsLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
      {errorMessage ? (
        <div
          role="alert"
          className="bg-error-tint border border-fog rounded-thumb p-3.5 flex items-start gap-2.5"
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

      <label htmlFor="login-email" className="flex flex-col gap-1.5">
        <span className="font-label text-label-md text-midnight">Email</span>
        <input
          id="login-email"
          name="email"
          type="email"
          autoComplete="email"
          required
          disabled={isLoading}
          placeholder="you@studio.com"
          className="w-full h-12 px-4 rounded-input bg-snow border border-fog text-body-sm text-midnight placeholder:text-slate focus:outline-none focus:border-iris focus-visible:ring-2 focus-visible:ring-iris focus-visible:ring-offset-2 focus-visible:ring-offset-snow disabled:opacity-60"
        />
      </label>

      <PasswordInput
        id="login-password"
        name="password"
        label="Password"
        autoComplete="current-password"
        placeholder="Enter your password"
        disabled={isLoading}
      />

      <Button type="submit" disabled={isLoading} className="w-full h-12 mt-1">
        <span>{isLoading ? "Logging in..." : "Log In"}</span>
        <ArrowRight size={18} strokeWidth={1.75} aria-hidden="true" />
      </Button>

      <div className="flex items-center gap-3 pt-1" role="separator" aria-label="or">
        <div className="h-px flex-1 bg-fog" />
        <span className="font-caption text-caption text-slate">or</span>
        <div className="h-px flex-1 bg-fog" />
      </div>

      <p className="text-center font-body text-body-sm text-slate">
        New here?{" "}
        <Link href={registerHref} className="text-iris font-semibold hover:underline">
          Register
        </Link>
      </p>
    </form>
  );
}