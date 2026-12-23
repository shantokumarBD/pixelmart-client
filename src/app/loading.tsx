export default function GlobalLoading() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-[70vh] w-full flex-1 flex-col items-center justify-center bg-chalk px-6 py-16 text-center"
    >
      <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-card border border-fog bg-snow shadow-sm">
        <svg
          className="h-11 w-11"
          viewBox="0 0 28 28"
          fill="none"
          aria-hidden="true"
        >
          <rect className="px-sq px-sq-1" x="0" y="0" width="8" height="8" rx="2" fill="#0B1220" />
          <rect className="px-sq px-sq-2" x="10" y="0" width="8" height="8" rx="2" fill="#0B1220" />
          <rect className="px-sq px-sq-3" x="0" y="10" width="8" height="8" rx="2" fill="#0B1220" />
          <rect className="px-sq px-sq-4" x="0" y="20" width="8" height="8" rx="2" fill="#0B1220" />
          <rect className="px-sq px-sq-5" x="10" y="20" width="8" height="8" rx="2" fill="#0B1220" />
          <rect className="px-sq px-sq-6" x="20" y="10" width="8" height="8" rx="2" fill="#0B1220" />
          <rect className="px-sq px-sq-volt" x="20" y="0" width="8" height="8" rx="2" fill="#C8F23D" />
        </svg>
      </div>

      <span className="mb-3 rounded-full border border-fog bg-snow px-3 py-1 font-label text-label-sm text-slate">
        Loading
      </span>

      <h1 className="font-h3 text-h3 text-midnight">Loading PixelMart</h1>

      <p className="mt-2 max-w-xs text-balance font-body text-body-sm text-slate">
        Assembling digital assets and your marketplace feed...
      </p>
    </div>
  );
}