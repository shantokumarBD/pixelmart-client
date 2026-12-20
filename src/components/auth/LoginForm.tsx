"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PasswordInput } from "@/components/forms/PasswordInput";
import { useToast } from "@/components/shared/ToastProvider";
import { ROUTES } from "@/constants/domain";

export function LoginForm() {
  const { showToast } = useToast();

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const formData = new FormData(e.currentTarget);
    
    const email = String(formData.get("email") || "").trim().toLowerCase();
    const password = String(formData.get("password") || "");

    showToast({
      title: "FormData test",
      description: `Email: ${email || "(empty)"} · Password length: ${password.length}`,
      tone: "info",
    });
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
      <label htmlFor="login-email" className="flex flex-col gap-1.5">
        <span className="font-label text-label-md text-midnight">Email</span>
        <input
          id="login-email"
          name="email"
          type="email"
          autoComplete="email"
          required
          placeholder="you@studio.com"
          className="w-full h-12 px-4 rounded-input bg-snow border border-fog text-body-sm text-midnight placeholder:text-slate focus:outline-none focus:border-iris focus-visible:ring-2 focus-visible:ring-iris focus-visible:ring-offset-2 focus-visible:ring-offset-snow"
        />
      </label>

      <PasswordInput
        id="login-password"
        name="password"
        label="Password"
        autoComplete="current-password"
        placeholder="Enter your password"
      />

      <Button type="submit" className="w-full h-12 mt-1">
        <span>Log In</span>
        <ArrowRight size={18} strokeWidth={1.75} aria-hidden="true" />
      </Button>

      <div className="flex items-center gap-3 pt-1" role="separator" aria-label="or">
        <div className="h-px flex-1 bg-fog" />
        <span className="font-caption text-caption text-slate">or</span>
        <div className="h-px flex-1 bg-fog" />
      </div>

      <p className="text-center font-body text-body-sm text-slate">
        New here?{" "}
        <Link href={ROUTES.register} className="text-iris font-semibold hover:underline">
          Register
        </Link>
      </p>
    </form>
  );
}