import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Format "3rd year CSE • section D" style captions. */
export function formatSubtitle(parts: Array<string | undefined | null>) {
  return parts.filter(Boolean).join(" • ");
}

/** Clamp a number between [min, max]. */
export function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}

/** Safe percent: avoids NaN when total === 0. */
export function pct(part: number, total: number) {
  if (!total) return 0;
  return (part / total) * 100;
}
