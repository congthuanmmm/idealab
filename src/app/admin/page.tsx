import { requireAdmin } from "@/lib/admin";
import Link from "next/link";
import { Notice, RankTable, Section, Stat } from "@/components/AdminUi";
import { loadClicks, loadSelector, loadUserSummary } from "@/lib/admin-data";
import { contentHealth } from "@/lib/admin-stats";
import { GROUP_KEYS, loadGroup } from "@/lib/camnang";
import { getIdea, getProduct, listAllIdeas } from "@/lib/content";
import { getMarketReport } from "@/lib/market-reports";

export default async function AdminHome() {
  await requireAdmin("/admin");
  const [users, clicks7, clicks30, selector7] = await Promise.all([loadUserSummary(), loadClicks(7), loadClicks(30), loadSelector(7)]);
  const health = contentHealth(listAllIdeas(), GROUP_KEYS.flatMap((g) => loadGroup(g)), getMarketReport, new Date().toISOString().slice(0, 10));
  const pct = (a: number, b: number) => (b ? `${Math.round((a / b) * 100)}%` : "0%");

  return (
    <main>
      <h1 className="mt-6 text-2xl font-extrabold tracking-[-0.03em] text-foreground">Tổng quan</h1>

      <Section title="Người dùng" aside={<Link href="/admin/nguoi-dung" className="text-sm text-accent underline underline-offset-4">Xem danh sách</Link>}>
        {users.ok ? (
          <div className="grid gap-3 sm:grid-cols-3">
            <Stat label="Tổng tài khoản" value={users.data.total} />
            <Stat label="Đăng ký hôm nay" value={users.data.today} />
            <Stat label="Đăng ký 7 ngày" value={users.data.week} />
          </div>
        ) : <Notice>Không đọc được Clerk: {users.error}</Notice>}
      </Section>

      <Section title="Click Xem trang" aside={<Link href="/admin/clicks" className="text-sm text-accent underline underline-offset-4">Chi tiết</Link>}>
        {clicks7.ok && clicks30.ok ? (
          <>
            <div className="grid gap-3 sm:grid-cols-3">
              <Stat label="7 ngày" value={clicks7.data.total} />
              <Stat label="30 ngày" value={clicks30.data.total} hint={`${clicks30.data.affiliate} click tiếp thị (${pct(clicks30.data.affiliate, clicks30.data.total)})`} />
              <Stat label="Từ Bộ chọn ngách (30 ngày)" value={clicks30.data.fromSelector} />
            </div>
            <h3 className="mt-5 text-sm font-semibold text-foreground">Top 5 sản phẩm, 30 ngày</h3>
            <div className="mt-2">
              <RankTable rows={clicks30.data.byProduct.slice(0, 5).map((r) => ({ label: getProduct(r.key)?.name ?? r.key, count: r.count }))} />
            </div>
          </>
        ) : <Notice>{(!clicks7.ok && clicks7.error) || (!clicks30.ok && clicks30.error)}</Notice>}
      </Section>

      <Section title="Bộ chọn ngách, 7 ngày">
        {selector7.ok ? (
          <>
            <div className="grid gap-3 sm:grid-cols-2">
              <Stat label="Lượt lọc" value={selector7.data.filters} />
              <Stat label="Lượt mở ngách" value={selector7.data.opens} />
            </div>
            <h3 className="mt-5 text-sm font-semibold text-foreground">Top 5 ngách được mở</h3>
            <div className="mt-2">
              <RankTable rows={selector7.data.topIdeas.slice(0, 5).map((r) => ({ label: getIdea(r.key)?.title ?? r.key, count: r.count }))} />
            </div>
          </>
        ) : <Notice>{selector7.error}</Notice>}
      </Section>

      <Section title="Tình trạng nội dung" aside={<Link href="/admin/noi-dung" className="text-sm text-accent underline underline-offset-4">Danh sách cần xử lý</Link>}>
        <div className="grid gap-3 sm:grid-cols-4">
          <Stat label="Ngách" value={health.published} hint={health.drafts ? `${health.drafts} bản nháp` : undefined} />
          <Stat label="Sản phẩm" value={health.products} />
          <Stat label="Link affiliate" value={`${health.affiliate}/${health.products}`} />
          <Stat label="Bài Cẩm nang" value={health.camNangPublished} hint={health.camNangDrafts.length ? `${health.camNangDrafts.length} bản nháp` : undefined} />
        </div>
        <ul className="mt-4 space-y-1 text-sm text-foreground">
          <li>{health.staleTraffic.length} sản phẩm thiếu hoặc cũ số liệu truy cập (quá 45 ngày)</li>
          <li>{health.noRevenue.length} sản phẩm chưa có doanh thu công bố</li>
          <li>{health.reportIssues.length} ngách thiếu báo cáo hoặc báo cáo cũ</li>
        </ul>
      </Section>
    </main>
  );
}
