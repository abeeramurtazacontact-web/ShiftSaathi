import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Format a number as Pakistani Rupees, e.g. Rs 1,24,000 */
export function formatPKR(amount: number, opts?: { compact?: boolean }) {
  if (!Number.isFinite(amount)) return "Rs 0";
  if (opts?.compact) {
    if (amount >= 10000000) return `Rs ${(amount / 10000000).toFixed(2)} Cr`;
    if (amount >= 100000) return `Rs ${(amount / 100000).toFixed(2)} Lac`;
    if (amount >= 1000) return `Rs ${(amount / 1000).toFixed(1)}k`;
  }
  return `Rs ${Math.round(amount).toLocaleString("en-PK")}`;
}

export function formatDate(date: string | Date | null | undefined) {
  if (!date) return "—";
  const d = typeof date === "string" ? new Date(date) : date;
  if (Number.isNaN(d.getTime())) return String(date);
  return d.toLocaleDateString("en-PK", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function slug(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}
