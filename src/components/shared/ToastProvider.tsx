"use client";

import {
  createContext,
  useCallback,
  useContext,
  useState,
  type ReactNode,
} from "react";
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Info,
  X,
} from "lucide-react";

export type ToastTone = "success" | "error" | "warning" | "info";

export interface ShowToastInput {
  title: string;
  description?: string;
  tone?: ToastTone;
}

interface ToastItem {
  id: string;
  title: string;
  description?: string;
  tone: ToastTone;
}

interface ToastContextValue {
  showToast: (input: ShowToastInput) => void;
  dismissToast: (id: string) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

const TONE_STYLES: Record<
  ToastTone,
  { badgeClass: string; barClass: string; role: "status" | "alert" }
> = {
  success: {
    badgeClass: "bg-success-tint text-success",
    barClass: "bg-success",
    role: "status",
  },
  error: {
    badgeClass: "bg-error-tint text-error",
    barClass: "bg-error",
    role: "alert",
  },
  warning: {
    badgeClass: "bg-warning-tint text-warning",
    barClass: "bg-warning",
    role: "status",
  },
  info: {
    badgeClass: "bg-info-tint text-info",
    barClass: "bg-info",
    role: "status",
  },
};

function ToastIcon({ tone }: { tone: ToastTone }) {
  if (tone === "success") {
    return <CheckCircle2 size={20} strokeWidth={1.75} aria-hidden="true" />;
  }
  if (tone === "error") {
    return <AlertCircle size={20} strokeWidth={1.75} aria-hidden="true" />;
  }
  if (tone === "warning") {
    return <AlertTriangle size={20} strokeWidth={1.75} aria-hidden="true" />;
  }
  return <Info size={20} strokeWidth={1.75} aria-hidden="true" />;
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const showToast = useCallback(
    (input: ShowToastInput) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const tone: ToastTone = input.tone ?? "info";

      setToasts((prev) => [
        ...prev,
        {
          id,
          title: input.title,
          description: input.description,
          tone,
        },
      ]);

      setTimeout(() => {
        dismissToast(id);
      }, 4000);
    },
    [dismissToast],
  );

  return (
    <ToastContext.Provider value={{ showToast, dismissToast }}>
      {children}

      <div
        aria-live="polite"
        className="fixed top-4 right-4 z-50 flex flex-col gap-3 w-[calc(100%-2rem)] max-w-[360px] pointer-events-none"
      >
        {toasts.map((toast) => {
          const style = TONE_STYLES[toast.tone];

          return (
            <div
              key={toast.id}
              role={style.role}
              className="pointer-events-auto w-full bg-snow border border-fog rounded-thumb shadow-[0_12px_32px_-12px_rgba(11,18,32,0.16)] overflow-hidden"
            >
              <div className="p-3.5 flex items-center gap-3">
                <span
                  className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${style.badgeClass}`}
                >
                  <ToastIcon tone={toast.tone} />
                </span>

                <div className="min-w-0 flex-1">
                  <p className="font-display text-label-sm font-bold text-midnight leading-snug">
                    {toast.title}
                  </p>
                  {toast.description ? (
                    <p className="text-caption text-slate truncate">
                      {toast.description}
                    </p>
                  ) : null}
                </div>

                <button
                  type="button"
                  aria-label="Dismiss toast"
                  onClick={() => dismissToast(toast.id)}
                  className="w-8 h-8 rounded-full bg-chalk border border-fog flex items-center justify-center text-slate hover:text-midnight shrink-0 transition-colors duration-micro"
                >
                  <X size={16} strokeWidth={1.75} aria-hidden="true" />
                </button>
              </div>

              <div className="h-1 w-full bg-chalk">
                <div
                  className={`h-full w-full origin-right ${style.barClass}`}
                  style={{ animation: "toast-shrink 4s linear forwards" }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const context = useContext(ToastContext);

  if (!context) {
    throw new Error("useToast must be used inside ToastProvider");
  }

  return context;
}
