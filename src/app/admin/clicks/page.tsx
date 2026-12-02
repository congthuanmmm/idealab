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
      <h1 className="text-2xl font-bold">Click Visit Site</h1>
      <div className="mt-4 flex gap-2 text-sm">
        {Object.keys(RANGES).map((k) => (
          <a key={k} href={`?range=${k}`} className={`rounded-md border px-3 py-1 ${k === rangeKey ? "btn-primary border-foreground bg-foreground text-background dark:border-transparent" : "border-border bg-card"}`}>
            {k === "all" ? "Tất cả" : `${k} ngày`}
          </a>
        ))}
        <span className="ml-auto self-center text-muted">Tổng: {total}</span>
      </div>
      {error && <p className="mt-4 rounded-md bg-amber-100 p-3 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400 text-sm">{error}</p>}
      <table className="mt-6 w-full rounded-xl border border-border bg-card text-sm">
        <thead className="text-left text-xs uppercase text-muted">
          <tr><th className="p-3">Sản phẩm</th><th className="p-3">Ý tưởng</th><th className="p-3">Link hiện tại</th><th className="p-3 text-right">Tổng click</th><th className="p-3 text-right">Click affiliate</th></tr>
        </thead>
        <tbody>
          {rows.map(({ p, c }) => (
            <tr key={p.slug} className="border-t border-border">
              <td className="p-3 font-bold">{p.name}</td>
              <td className="p-3 text-xs">{p.idea.title}</td>
              <td className="p-3 text-xs">{p.affiliateUrl ? "Affiliate" : "Trang chủ"}</td>
              <td className="p-3 text-right">{c.total}</td>
              <td className="p-3 text-right">{c.affiliate}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </main>
  );
}
