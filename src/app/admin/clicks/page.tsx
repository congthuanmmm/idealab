import type { Metadata } from "next";
import { listProducts } from "@/lib/content";
import { adminClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Clicks", robots: { index: false, follow: false } };

const RANGES = { "7": 7, "30": 30, all: 0 } as const;

export default async function ClicksPage({ searchParams }: { searchParams: Promise<{ range?: string | string[] }> }) {
  const { range } = await searchParams;
  const rangeKey = range === "7" || range === "all" ? range : "30";
  const days = RANGES[rangeKey];
  const db = adminClient();
  const counts = new Map<string, { total: number; affiliate: number }>();
  let error: string | null = null;
  if (!db) error = "Chưa cấu hình SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY.";
  else {
    const since = days ? new Date(Date.now() - days * 864e5).toISOString() : null;
    const PAGE = 1000;
    for (let from = 0; ; from += PAGE) {
      let q = db.from("clicks").select("product_slug,is_affiliate").order("id").range(from, from + PAGE - 1);
      if (since) q = q.gte("created_at", since);
      const { data, error: e } = await q;
      if (e) {
        error = e.message;
        break;
      }
      for (const r of data ?? []) {
        const c = counts.get(r.product_slug) ?? { total: 0, affiliate: 0 };
        c.total++;
        if (r.is_affiliate) c.affiliate++;
        counts.set(r.product_slug, c);
      }
      if (!data || data.length < PAGE) break;
    }
  }
  const rows = listProducts()
    .map((p) => ({ p, c: counts.get(p.slug) ?? { total: 0, affiliate: 0 } }))
    .sort((a, b) => b.c.total - a.c.total);
  const total = rows.reduce((s, r) => s + r.c.total, 0);

  return (
    <main className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="text-center text-3xl font-extrabold tracking-[-0.03em] text-foreground">Lượt bấm Xem trang</h1>
      <div className="mt-5 flex flex-wrap items-center gap-3 text-sm">
        <div className="inline-flex rounded-lg bg-surface-subtle p-1">
          {Object.keys(RANGES).map((k) => (
            <a
              key={k}
              href={`?range=${k}`}
              className={`inline-flex min-h-9 items-center rounded-md px-3.5 font-medium transition-colors duration-200 ${
                k === rangeKey ? "bg-card font-semibold text-foreground shadow-xs" : "text-muted hover:text-foreground"
              }`}
            >
              {k === "all" ? "Tất cả" : `${k} ngày`}
            </a>
          ))}
        </div>
        <span className="ml-auto tabular-nums text-muted">
          Tổng: <strong className="text-foreground">{total}</strong>
        </span>
      </div>
      {error && (
        <p className="mt-4 rounded-lg border border-border bg-surface-subtle p-4 text-sm text-foreground">{error}</p>
      )}
      <div className="mt-6 overflow-x-auto rounded-xl border border-border bg-card">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-border bg-surface-subtle/60 text-muted">
            <tr>
              <th className="p-3 font-medium">Sản phẩm</th>
              <th className="p-3 font-medium">Ý tưởng</th>
              <th className="p-3 font-medium">Link hiện tại</th>
              <th className="p-3 text-right font-medium">Tổng click</th>
              <th className="p-3 text-right font-medium">Click tiếp thị</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ p, c }) => (
              <tr key={p.slug} className="border-t border-border">
                <td className="p-3 text-base font-semibold text-foreground">{p.name}</td>
                <td className="p-3 text-sm text-muted">{p.idea.title}</td>
                <td className="p-3 text-sm text-muted">{p.affiliateUrl ? "Tiếp thị" : "Trang chủ"}</td>
                <td className="p-3 text-right tabular-nums">{c.total}</td>
                <td className="p-3 text-right tabular-nums">{c.affiliate}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
