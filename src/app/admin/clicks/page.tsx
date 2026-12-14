import { requireAdmin } from "@/lib/admin";
import { DataTable, Notice, RankTable, Section, Stat } from "@/components/AdminUi";
import { loadClicks } from "@/lib/admin-data";
import { getIdea, listProducts } from "@/lib/content";

const RANGES = { "7": 7, "30": 30, all: 0 } as const;

export default async function ClicksPage({ searchParams }: { searchParams: Promise<{ range?: string | string[] }> }) {
  await requireAdmin("/admin");
  const { range } = await searchParams;
  const rangeKey = range === "7" || range === "all" ? range : "30";
  const res = await loadClicks(RANGES[rangeKey] || null);
  const counts = res.ok ? res.data.product : new Map<string, number>();
  const rows = listProducts()
    .map((p) => ({ p, total: counts.get(p.slug) ?? 0 }))
    .sort((a, b) => b.total - a.total);

  return (
    <main>
      <h1 className="mt-6 text-2xl font-extrabold tracking-[-0.03em] text-foreground">Lượt bấm Xem trang</h1>
      <div className="mt-4 inline-flex rounded-lg bg-surface-subtle p-1 text-sm">
        {Object.keys(RANGES).map((k) => (
          <a
            key={k}
            href={`?range=${k}`}
            className={`inline-flex min-h-9 items-center rounded-md px-3.5 font-medium transition-colors duration-200 ${k === rangeKey ? "bg-card font-semibold text-foreground shadow-xs" : "text-muted hover:text-foreground"}`}
          >
            {k === "all" ? "Tất cả" : `${k} ngày`}
          </a>
        ))}
      </div>
      {!res.ok ? (
        <div className="mt-6"><Notice>{res.error}</Notice></div>
      ) : (
        <>
          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            <Stat label="Tổng click" value={res.data.total} />
            <Stat label="Click tiếp thị" value={res.data.affiliate} />
            <Stat label="Từ Bộ chọn ngách" value={res.data.fromSelector} />
          </div>
          <Section title="Theo sản phẩm">
            <DataTable head={["Sản phẩm", "Ý tưởng", "Link hiện tại", "Click"]}>
              {rows.map(({ p, total }) => (
                <tr key={p.slug} className="border-t border-border">
                  <td className="p-3 font-semibold text-foreground">{p.name}</td>
                  <td className="p-3 text-muted">{p.idea.title}</td>
                  <td className="p-3 text-muted">{p.affiliateUrl ? "Tiếp thị" : "Trang chủ"}</td>
                  <td className="p-3 tabular-nums">{total}</td>
                </tr>
              ))}
            </DataTable>
          </Section>
          <div className="grid gap-6 md:grid-cols-3">
            <Section title="Theo ngách"><RankTable rows={res.data.byIdea.map((r) => ({ label: getIdea(r.key)?.title ?? r.key, count: r.count }))} /></Section>
            <Section title="Theo quốc gia"><RankTable rows={res.data.byCountry.map((r) => ({ label: r.key, count: r.count }))} /></Section>
            <Section title="Theo nguồn"><RankTable rows={res.data.bySource.map((r) => ({ label: r.key, count: r.count }))} /></Section>
          </div>
        </>
      )}
    </main>
  );
}
