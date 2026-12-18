export function formatPaisa(paisa: number): string {
  if (!Number.isFinite(paisa) || paisa < 0) {
    return "৳0";
  }

  const taka = paisa / 100;
  const formatted = Number.isInteger(taka) ? taka.toString() : taka.toFixed(2);
  return `৳${formatted}`;
}

export function formatPaisaBdt(paisa: number): string {
  if (!Number.isFinite(paisa) || paisa < 0) {
    return "0.00 BDT";
  }

  return `${(paisa / 100).toFixed(2)} BDT`;
}

export function bdtToPaisa(bdt: number): number {
  if (!Number.isFinite(bdt) || bdt < 0) {
    return 0;
  }

  return Math.round(bdt * 100);
}

export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) {
    return "0 KB";
  }

  const kb = bytes / 1024;
  if (kb < 1024) {
    return `${kb.toFixed(1)} KB`;
  }

  const mb = kb / 1024;
  return `${mb.toFixed(2)} MB`;
}

export function formatDate(value: string | Date): string {
  const date = typeof value === "string" ? new Date(value) : value;

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}