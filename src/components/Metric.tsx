import type { Product } from "@/lib/schema";
import { compact, usd, viDate } from "@/lib/format";

export function RevenueCell({ product }: { product: Product }) {
  const r = product.revenue;
  if (!r) return <span className="text-muted">Chưa công bố</span>;
  return (
    <span className="flex flex-col">
      <span className="font-bold">{usd(r.amountUsd)}{r.period === "month" ? "/tháng" : r.period === "year" ? "/năm" : ""}</span>
      <a href={r.sourceUrl} target="_blank" rel="nofollow noopener" className="text-[11px] text-muted underline decoration-dotted hover:text-foreground">
        {r.sourceLabel.split(" (")[0]} · {viDate(r.publishedAt)}
      </a>
    </span>
  );
}

export function TrafficCell({ product }: { product: Product }) {
  const t = product.traffic;
  if (!t) return <span className="text-muted">Chưa có</span>;
  const month = t.measuredMonth?.split("-").reverse().join("/");
  const source = `${t.source.split(" (")[0]} · ${month ? `Ước tính toàn cầu ${month}` : viDate(t.fetchedAt)}`;
  return (
    <span className="flex flex-col">
      <span className="font-bold">{compact(t.value)}{t.unit === "installs" ? " lượt cài" : " lượt"}{t.period === "month" ? "/tháng" : t.period === "year" ? "/năm" : ""}</span>
      {t.sourceUrl ? (
        <a href={t.sourceUrl} target="_blank" rel="nofollow noopener" className="text-[11px] text-muted underline decoration-dotted hover:text-foreground">{source}</a>
      ) : <span className="text-[11px] text-muted">{source}</span>}
    </span>
  );
}

export function StatCard({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="rounded-xl border border-border bg-card p-4">
      <div className="text-xs uppercase tracking-wide text-muted">{label}</div>
      <div className="mt-1 text-xl font-bold">{value}</div>
      {hint && <div className="mt-1 text-xs text-muted">{hint}</div>}
    </div>
  );
}
