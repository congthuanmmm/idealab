import type { Product } from "@/lib/schema";
import { compact, usd, viDate } from "@/lib/format";

export function RevenueCell({ product }: { product: Product }) {
  const r = product.revenue;
  if (!r) return <span className="text-sm text-muted">Chưa công bố</span>;
  return (
    <span className="flex flex-col">
      <span className="whitespace-nowrap text-base font-semibold tabular-nums text-foreground">
        {usd(r.amountUsd)}
        {r.period === "month" ? "/tháng" : r.period === "year" ? "/năm" : ""}
      </span>
      <a
        href={r.sourceUrl}
        target="_blank"
        rel="nofollow noopener"
        className="text-sm text-muted underline decoration-dotted underline-offset-2 transition-colors duration-200 hover:text-foreground"
      >
        {r.sourceLabel.split(" (")[0]} · {viDate(r.publishedAt)}
      </a>
    </span>
  );
}

export function TrafficCell({ product }: { product: Product }) {
  const t = product.traffic;
  if (!t) return <span className="text-sm text-muted">Chưa có</span>;
  const month = t.measuredMonth?.split("-").reverse().join("/");
  const source = `${t.source.split(" (")[0]} · ${month ? `Ước tính ${month}` : viDate(t.fetchedAt)}`;
  return (
    <span className="flex flex-col">
      <span className="whitespace-nowrap text-base font-semibold tabular-nums text-foreground">
        {compact(t.value)}
        {t.unit === "installs" ? " lượt cài" : " lượt"}
        {t.period === "month" ? "/tháng" : t.period === "year" ? "/năm" : ""}
      </span>
      {t.sourceUrl ? (
        <a
          href={t.sourceUrl}
          target="_blank"
          rel="nofollow noopener"
          className="text-sm text-muted underline decoration-dotted underline-offset-2 transition-colors duration-200 hover:text-foreground"
        >
          {source}
        </a>
      ) : (
        <span className="text-sm text-muted">{source}</span>
      )}
    </span>
  );
}

export function StatCard({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="py-4 sm:px-5 sm:first:pl-0 sm:last:pr-0">
      <div className="text-sm font-medium text-muted">{label}</div>
      <div className="mt-1 text-xl font-bold tabular-nums tracking-[-0.02em] text-foreground">{value}</div>
      {hint && <div className="mt-1 text-sm text-muted">{hint}</div>}
    </div>
  );
}
