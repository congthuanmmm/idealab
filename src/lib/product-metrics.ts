import type { Product } from "./schema";
import { viDate } from "./format";

export type RevenueGroup = string;

type RevenueObservation = {
  amount: number;
  currency: "USD" | "EUR";
  qualifier?: "approximate" | "at_least";
  typeLabel: string;
  periodLabel: string;
  publishedAt?: string;
  sourceUrl: string;
  sourceLabel: string;
  group: RevenueGroup | null;
};

const reportedRevenueLabel = { month: "Doanh thu tháng", year: "Doanh thu năm", total: "Doanh thu lũy kế" };
const observationLabel = { revenue: "Doanh thu", mrr: "MRR", arr: "ARR" };

export function formatMeasuredMonth(month: string) {
  return month.split("-").reverse().join("/");
}

export function revenueGroupLabel(group: RevenueGroup) {
  return `Doanh thu tháng ${formatMeasuredMonth(group)} (USD)`;
}

export function productRevenue({ revenue, revenueAllTime, revenueObservations = [] }: Product): RevenueObservation[] {
  const observations = revenueObservations.map<RevenueObservation>((observation) => ({
    ...observation,
    typeLabel: observationLabel[observation.kind],
    group: null,
  }));

  const normalizeReported = (report: NonNullable<Product["revenue"]>): RevenueObservation => ({
    amount: report.amountUsd,
    currency: "USD",
    typeLabel: reportedRevenueLabel[report.period],
    periodLabel: report.measuredMonth ? `Tháng ${formatMeasuredMonth(report.measuredMonth)}` : `Công bố ${viDate(report.publishedAt)}`,
    publishedAt: report.publishedAt,
    sourceUrl: report.sourceUrl,
    sourceLabel: report.sourceLabel,
    group: report.period === "month" ? report.measuredMonth ?? null : null,
  });

  return [
    ...(revenue ? [normalizeReported(revenue)] : []),
    ...observations,
    ...(revenueAllTime ? [normalizeReported(revenueAllTime)] : []),
  ];
}

export function revenueSortValue(product: Product, group: RevenueGroup): number | null {
  const comparable = productRevenue(product).find((observation) => observation.group === group);
  return comparable?.amount ?? null;
}

const EUR_TO_USD = 1.08;

export function revenueComparableUsd(product: Product): number | null {
  const observations = productRevenue(product);
  if (!observations.length) return null;
  let best = 0;
  for (const obs of observations) {
    const usd = obs.currency === "EUR" ? obs.amount * EUR_TO_USD : obs.amount;
    const isAnnual = obs.typeLabel === "ARR" || obs.typeLabel === "Doanh thu năm";
    const monthly = isAnnual ? usd / 12 : usd;
    if (monthly > best) best = monthly;
  }
  return best;
}
