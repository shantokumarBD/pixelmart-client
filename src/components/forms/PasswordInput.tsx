"use client";

import { useState } from "react";
import { CheckCircle2, Circle, Eye, EyeOff } from "lucide-react";

interface PasswordInputProps {
  id: string;
  name: string;
  label: string;
  placeholder?: string;
  autoComplete?: string;
  error?: string;
  disabled?: boolean;
  showStrength?: boolean;
  required?: boolean;
}

const STRENGTH_LABELS = ["Strength", "Weak", "Fair", "Strong"] as const;

export function PasswordInput({
  id,
  name,
  label,
  placeholder = "Enter your password",
  autoComplete = "current-password",
  error,
  disabled = false,
  showStrength = false,
  required = true,
}: PasswordInputProps) {
  const [showPassword, setShowPassword] = useState(false);
  const [typedPassword, setTypedPassword] = useState("");

  const rules = [
    { label: "At least 6 characters", met: typedPassword.length >= 6 },
    { label: "One uppercase letter", met: /[A-Z]/.test(typedPassword) },
    { label: "One lowercase letter", met: /[a-z]/.test(typedPassword) },
  ];

  const score = rules.filter((rule) => rule.met).length;

  const strengthColor =
    score === 1
      ? "bg-error"
      : score === 2
        ? "bg-amber"
        : score === 3
          ? "bg-success"
          : "bg-fog";

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="font-label text-label-md text-midnight">
        {label}
      </label>

      <div className="relative flex items-center">
        <input
          id={id}
          name={name}
          type={showPassword ? "text" : "password"}
          autoComplete={autoComplete}
          required={required}
          disabled={disabled}
          placeholder={placeholder}
          aria-invalid={error ? "true" : "false"}
          onChange={
            showStrength ? (e) => setTypedPassword(e.target.value) : undefined
          }
          className={`w-full h-12 pl-4 pr-12 rounded-input bg-snow border text-body-sm text-midnight placeholder:text-slate focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-snow disabled:opacity-60 ${
            error
              ? "border-error focus-visible:ring-error"
              : "border-fog focus:border-iris focus-visible:ring-iris"
          }`}
        />

        <button
          type="button"
          aria-label={showPassword ? "Hide password" : "Show password"}
          aria-pressed={showPassword}
          onClick={() => setShowPassword((prev) => !prev)}
          className="absolute right-1.5 w-9 h-9 rounded-input text-slate hover:text-midnight hover:bg-chalk inline-flex items-center justify-center transition-colors duration-micro"
        >
          {showPassword ? (
            <EyeOff size={20} strokeWidth={1.75} aria-hidden="true" />
          ) : (
            <Eye size={20} strokeWidth={1.75} aria-hidden="true" />
          )}
        </button>
      </div>

      {error ? (
        <span className="inline-flex items-center gap-1.5 self-start px-2.5 py-1 rounded-input bg-error-tint font-caption text-caption text-midnight">
          <span className="w-1.5 h-1.5 rounded-pill bg-error shrink-0" />
          {error}
        </span>
      ) : null}

      {showStrength ? (
        <>
          <div className="flex items-center gap-2.5 pt-0.5">
            <div className="flex-1 grid grid-cols-3 gap-1.5" aria-hidden="true">
              {[1, 2, 3].map((step) => (
                <span
                  key={step}
                  className={`h-1.5 rounded-pill transition-colors duration-micro ${
                    score >= step ? strengthColor : "bg-fog"
                  }`}
                />
              ))}
            </div>
            <span className="font-caption text-caption text-slate min-w-[48px] text-right">
              {STRENGTH_LABELS[score]}
            </span>
          </div>

          <ul className="flex flex-col gap-1 pt-0.5">
            {rules.map((rule) => (
              <li
                key={rule.label}
                className={`flex items-center gap-2 font-caption text-caption ${
                  rule.met ? "text-midnight" : "text-slate"
                }`}
              >
                {rule.met ? (
                  <CheckCircle2
                    size={16}
                    strokeWidth={1.75}
                    className="text-success shrink-0"
                    aria-hidden="true"
                  />
                ) : (
                  <Circle
                    size={16}
                    strokeWidth={1.75}
                    className="text-slate shrink-0"
                    aria-hidden="true"
                  />
                )}
                <span>{rule.label}</span>
              </li>
            ))}
          </ul>
        </>
      ) : null}
    </div>
  );
}