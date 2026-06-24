import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Build a URL-safe slug from arbitrary text. */
export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/['"]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export function formatNumber(value: number, opts?: Intl.NumberFormatOptions): string {
  return new Intl.NumberFormat("en-IN", opts).format(value);
}

export function formatDate(date: Date | string | null | undefined): string {
  if (!date) return "—";
  const d = typeof date === "string" ? new Date(date) : date;
  return d.toLocaleDateString("en-IN", { year: "numeric", month: "short", day: "numeric" });
}

export function relativeYearsAgo(year: number): string {
  const diff = new Date().getFullYear() - year;
  if (diff <= 0) return "this year";
  if (diff === 1) return "1 year ago";
  return `${diff} years ago`;
}

/** Trend direction given two numbers and whether higher is better. */
export function trendOf(latest: number, previous: number, higherIsBetter: boolean) {
  const delta = latest - previous;
  const pct = previous !== 0 ? (delta / Math.abs(previous)) * 100 : 0;
  const rising = delta > 0;
  const good = higherIsBetter ? rising : !rising;
  return { delta, pct, rising, good, flat: delta === 0 };
}
