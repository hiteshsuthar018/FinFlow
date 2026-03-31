import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number, currency = "INR"): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDate(date: Date | string): string {
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(date));
}

export function formatShortDate(date: Date | string): string {
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
  }).format(new Date(date));
}

export const CATEGORY_CONFIG = {
  FOOD: { label: "Food", icon: "🍔", color: "#f97316" },
  TRAVEL: { label: "Travel", icon: "🚗", color: "#3b82f6" },
  BILLS: { label: "Bills", icon: "💡", color: "#eab308" },
  ENTERTAINMENT: { label: "Entertainment", icon: "🎮", color: "#a855f7" },
  OTHERS: { label: "Others", icon: "📦", color: "#6b7280" },
} as const;

export type CategoryKey = keyof typeof CATEGORY_CONFIG;
