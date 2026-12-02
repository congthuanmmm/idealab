import type { Product } from "./schema";

export function monthlyRevenue(product: Product): number | null {
  const { revenue } = product;
  if (revenue?.period === "month") return revenue.amountUsd;
  if (revenue?.period === "year") return revenue.amountUsd / 12;
  return null;
}

export function monthlyVisits({ traffic }: Product): number | null {
  return traffic?.unit === "visits" && traffic.period === "month" ? traffic.value : null;
}

export function usd(n: number | undefined | null): string {
  if (n == null) return "Chưa công bố";
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(1).replace(/\.0$/, "")}M`;
  if (n >= 10_000) return `$${Math.round(n / 1000)}k`;
  if (n >= 1000) return `$${(n / 1000).toFixed(1).replace(/\.0$/, "")}k`;
  return `$${Math.round(n)}`;
}

export function compact(n: number | undefined | null): string {
  if (n == null) return "—";
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1).replace(/\.0$/, "")}M`;
  if (n >= 1000) return `${(n / 1000).toFixed(1).replace(/\.0$/, "")}k`;
  return String(Math.round(n));
}

export function viDate(iso: string): string {
  const [y, m, d] = iso.slice(0, 10).split("-");
  return `${d}/${m}/${y}`;
}

export const COMPETITION_VI = { low: "Thấp", medium: "Trung bình", high: "Cao" } as const;
export const MONETIZATION_VI = { ads: "Ads", iap: "IAP", subscription: "Subs", one_time: "Mua 1 lần" } as const;
export const PLATFORM_VI = { app: "App", saas: "SaaS", both: "App + SaaS" } as const;
export const COLOR_BG = {
  blue: "bg-sky-100 dark:bg-sky-400/15", green: "bg-emerald-100 dark:bg-emerald-400/15", pink: "bg-pink-100 dark:bg-pink-400/15",
  purple: "bg-violet-100 dark:bg-violet-400/15", yellow: "bg-amber-100 dark:bg-amber-400/15", orange: "bg-orange-100 dark:bg-orange-400/15",
} as const;

export const COLOR_CARD = {
  blue: "dark:bg-indigo-400/[0.09]", green: "dark:bg-emerald-400/[0.07]", pink: "dark:bg-pink-400/[0.07]",
  purple: "dark:bg-violet-400/[0.09]", yellow: "dark:bg-amber-400/[0.06]", orange: "dark:bg-orange-400/[0.06]",
} as const;
