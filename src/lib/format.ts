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
  if (n == null) return "-";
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
