import type { ReactNode } from "react";

export function Stat({ label, value, hint }: { label: string; value: ReactNode; hint?: ReactNode }) {
  return (
    <div className="rounded-[14px] border border-border bg-card p-4">
      <p className="oa-label">{label}</p>
      <p className="mt-1.5 font-mono text-2xl font-semibold tabular-nums tracking-[-0.02em] text-foreground">{value}</p>
      {hint ? <p className="mt-1 text-xs text-muted">{hint}</p> : null}
    </div>
  );
}

export function Notice({ children }: { children: ReactNode }) {
  return <p className="rounded-[10px] border border-border bg-surface-subtle p-4 text-sm text-foreground">{children}</p>;
}

export function Section({ title, children, aside }: { title: string; children: ReactNode; aside?: ReactNode }) {
  return (
    <section className="mt-10">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-base font-bold tracking-[-0.02em] text-foreground">{title}</h2>
        {aside}
      </div>
      <div className="mt-3">{children}</div>
    </section>
  );
}

export function RankTable({ rows, empty = "Chưa có dữ liệu." }: { rows: { label: ReactNode; count: number }[]; empty?: string }) {
  if (!rows.length) return <p className="text-sm text-muted">{empty}</p>;
  const max = Math.max(...rows.map((r) => r.count));
  return (
    <ul className="divide-y divide-border overflow-hidden rounded-[14px] border border-border bg-card">
      {rows.map((r, i) => (
        <li key={i} className="relative flex items-center justify-between gap-3 px-4 py-2.5 text-[13.5px]">
          <span aria-hidden className="absolute inset-y-0 left-0 bg-accent/10" style={{ width: `${(r.count / max) * 100}%` }} />
          <span className="relative min-w-0 truncate text-foreground">{r.label}</span>
          <span className="relative shrink-0 font-mono text-[13px] font-semibold tabular-nums text-foreground">{r.count}</span>
        </li>
      ))}
    </ul>
  );
}

export function DataTable({ head, children }: { head: string[]; children: ReactNode }) {
  return (
    <div className="overflow-x-auto rounded-[14px] border border-border bg-card">
      <table className="w-full text-left text-[13.5px]">
        <thead className="border-b border-border bg-surface-subtle/75">
          <tr>{head.map((h) => <th key={h} className="oa-label px-3.5 py-2.5">{h}</th>)}</tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}
