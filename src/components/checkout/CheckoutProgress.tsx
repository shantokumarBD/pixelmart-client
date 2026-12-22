import { Check } from "lucide-react";

export function CheckoutProgress() {
  return (
    <nav aria-label="Checkout progress" className="flex items-center gap-2 sm:gap-3">
      {/* Step 1: Cart */}
      <div className="inline-flex items-center gap-1.5 sm:gap-2">
        <span
          className="w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-volt text-on-volt inline-flex items-center justify-center"
          aria-hidden="true"
        >
          <Check size={13} strokeWidth={2.25} />
        </span>
        <span className="font-label text-label-sm text-midnight">Cart</span>
      </div>

      <span className="flex-1 sm:flex-none sm:w-10 h-px bg-midnight" aria-hidden="true" />

      {/* Step 2: Checkout */}
      <div className="inline-flex items-center gap-1.5 sm:gap-2" aria-current="step">
        <span className="w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-midnight text-snow font-label text-label-sm inline-flex items-center justify-center tabular-nums">
          2
        </span>
        <span className="font-label text-label-sm text-midnight">Checkout</span>
      </div>

      <span className="flex-1 sm:flex-none sm:w-10 h-px bg-fog" aria-hidden="true" />

      {/* Step 3: Payment */}
      <div className="inline-flex items-center gap-1.5 sm:gap-2">
        <span className="w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-snow border border-fog text-slate font-label text-label-sm inline-flex items-center justify-center tabular-nums">
          3
        </span>
        <span className="font-label text-label-sm text-slate">Payment</span>
      </div>
    </nav>
  );
}