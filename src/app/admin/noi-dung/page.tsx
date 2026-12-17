import { requireAdmin } from "@/lib/admin";
import Link from "next/link";
import { DataTable, Section, Stat } from "@/components/AdminUi";
import { contentHealth, STALE_DAYS } from "@/lib/admin-stats";
import { GROUPS, GROUP_KEYS, loadGroup, type Group } from "@/lib/camnang";
import { listAllIdeas } from "@/lib/content";
import { viDate } from "@/lib/format";
import { getMarketReport } from "@/lib/market-reports";

const link = "text-accent underline underline-offset-4";

export default async function ContentPage() {
  await requireAdmin("/admin");
  const cam = GROUP_KEYS.flatMap((g) => loadGroup(g));
  const h = contentHealth(listAllIdeas(), cam, getMarketReport, new Date().toISOString().slice(0, 10));

  return (
    <main>
      <h1 className="mt-6 text-2xl font-extrabold tracking-[-0.03em] text-foreground">Tình trạng nội dung</h1>
      <div className="mt-4 grid gap-3 sm:grid-cols-4">
        <Stat label="Ngách đã đăng" value={h.published} hint={h.drafts ? `${h.drafts} bản nháp` : undefined} />
        <Stat label="Sản phẩm" value={h.products} />
        <Stat label="Link affiliate" value={`${h.affiliate}/${h.products}`} />
        <Stat label="Bài Cẩm nang" value={h.camNangPublished} hint={h.camNangByGroup.map((g) => `${GROUPS[g.key as Group]?.label ?? g.key}: ${g.count}`).join(" · ")} />
      </div>

      <Section title={`Số liệu truy cập thiếu hoặc cũ hơn ${STALE_DAYS} ngày (${h.staleTraffic.length})`}>
        <DataTable head={["Sản phẩm", "Ngách", "Lấy lúc"]}>
          {h.staleTraffic.map((s) => (
            <tr key={s.slug} className="border-t border-border">
              <td className="p-3 font-semibold text-foreground">{s.name}</td>
              <td className="p-3"><Link href={`/y-tuong/${s.idea}`} className={link}>{s.ideaTitle}</Link></td>
              <td className="p-3 text-muted">{s.fetchedAt ? `${viDate(s.fetchedAt)} (${s.age} ngày trước)` : "Chưa có số liệu"}</td>
            </tr>
          ))}
        </DataTable>
      </Section>

      <Section title={`Chưa có doanh thu công bố (${h.noRevenue.length})`}>
        <DataTable head={["Sản phẩm", "Ngách"]}>
          {h.noRevenue.map((s) => (
            <tr key={s.slug} className="border-t border-border">
              <td className="p-3 font-semibold text-foreground">{s.name}</td>
              <td className="p-3"><Link href={`/y-tuong/${s.idea}`} className={link}>{s.ideaTitle}</Link></td>
            </tr>
          ))}
        </DataTable>
      </Section>

      <Section title={`Báo cáo thiếu hoặc cũ (${h.reportIssues.length})`}>
        <DataTable head={["Ngách", "Vấn đề", "Kiểm tra lúc"]}>
          {h.reportIssues.map((r) => (
            <tr key={r.idea} className="border-t border-border">
              <td className="p-3"><Link href={`/y-tuong/${r.idea}`} className={link}>{r.title}</Link></td>
              <td className="p-3 text-muted">{r.issue}</td>
              <td className="p-3 text-muted">{r.checkedAt ? viDate(r.checkedAt) : "-"}</td>
            </tr>
          ))}
        </DataTable>
      </Section>

      <Section title={`Bài Cẩm nang nháp (${h.camNangDrafts.length})`}>
        {h.camNangDrafts.length ? (
          <ul className="space-y-1 text-sm">
            {h.camNangDrafts.map((d) => <li key={`${d.group}/${d.slug}`} className="text-foreground">{d.title} <span className="text-muted">({d.group}/{d.slug})</span></li>)}
          </ul>
        ) : <p className="text-sm text-muted">Không có bài nháp.</p>}
      </Section>
    </main>
  );
}
