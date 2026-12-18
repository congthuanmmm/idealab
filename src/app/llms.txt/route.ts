import { listCollections } from "@/lib/collections";
import { listIdeas, listProducts } from "@/lib/content";
import { getMarketReport } from "@/lib/market-reports";
import { productRevenue, revenueComparableUsd } from "@/lib/product-metrics";
import { SITE_URL } from "@/lib/site";
import { GROUPS, GROUP_KEYS, entries, entryHref } from "@/lib/camnang";

export const dynamic = "force-static";

export function GET() {
  const ideas = listIdeas();
  const products = listProducts();
  const collections = listCollections();
  const revenueProducts = products
    .filter((p) => revenueComparableUsd(p) !== null)
    .sort((a, b) => (revenueComparableUsd(b) ?? 0) - (revenueComparableUsd(a) ?? 0));
  const trafficCount = products.filter((p) => p.traffic?.unit === "visits").length;
  const reportCount = ideas.filter((i) => Boolean(getMarketReport(i.slug))).length;

  const lines = [
    "# Ngach.app",
    "",
    `> Kho ý tưởng App và SaaS miễn phí bằng tiếng Việt dành cho Indie Hacker và Vibe Coder. Hiện có ${ideas.length} ngách, ${products.length} sản phẩm tham khảo (${revenueProducts.length} sản phẩm có Revenue công bố kèm nguồn, ${trafficCount} sản phẩm có số liệu lượt truy cập web), ${reportCount} Báo cáo thị trường Việt Nam và hệ thống Cẩm nang Vibe Code.`,
    "",
    "## Điều hướng chính",
    `- [Trang chủ & Danh mục sản phẩm](${SITE_URL}): lọc, tìm kiếm và so sánh ${products.length} sản phẩm App & SaaS.`,
    `- [Bảng xếp hạng & Tổng hợp](${SITE_URL}/top): ${collections.length} bảng xếp hạng theo Revenue, lượt truy cập, thời gian làm MVP, mô hình kiếm tiền và Báo cáo thị trường VN.`,
    `- [Bắt đầu](${SITE_URL}/bat-dau): quy trình 5 bước từ chọn ngách đến build và ra mắt, kèm bài Cẩm nang nên đọc ở từng bước.`,
    ...(GROUP_KEYS.some((group) => entries(group).length)
      ? [`- [Cẩm nang Vibe Code](${SITE_URL}/cam-nang): tài liệu tiếng Việt về cách làm app và SaaS bằng AI.`]
      : []),
    `- [Phương pháp đối chiếu dữ liệu](${SITE_URL}/phuong-phap): quy tắc kiểm chứng nguồn Revenue, traffic và cửa hàng ứng dụng.`,
    "",
    "## Bảng xếp hạng & tổng hợp theo dữ liệu thật",
    ...collections.map((c) => `- [${c.title}](${SITE_URL}/top/${c.slug}): ${c.description} (${c.countLabel}, cập nhật ${c.updatedAt}).`),
    "",
    "## Sản phẩm có Revenue công bố nổi bật",
    ...revenueProducts.slice(0, 15).map((p) => {
      const obs = productRevenue(p)[0];
      const prefix = obs?.qualifier === "approximate" ? "≈ " : "";
      const suffix = obs?.qualifier === "at_least" ? "+" : "";
      const figure = obs ? `${prefix}${obs.amount.toLocaleString("en-US")}${suffix} ${obs.currency} (${obs.typeLabel} · ${obs.periodLabel}, nguồn: ${obs.sourceLabel})` : "";
      return `- [${p.name}](${SITE_URL}/y-tuong/${p.idea.slug}#san-pham-${p.slug}) (${p.idea.title}): ${figure}`;
    }),
    "",
    "## 14 Ngách ý tưởng App & SaaS",
    ...ideas.map((i) => {
      const reportNote = getMarketReport(i.slug) ? ` [Báo cáo thị trường VN](${SITE_URL}/y-tuong/${i.slug}/bao-cao)` : "";
      return `- [${i.title}](${SITE_URL}/y-tuong/${i.slug}): ${i.tagline} Sản phẩm: ${i.products.map((p) => p.name).join(", ")}.${reportNote}`;
    }),
    "",
    ...GROUP_KEYS.flatMap((group) => {
      const articles = entries(group);
      if (articles.length === 0) return [];
      const { label, intro } = GROUPS[group];
      return [
        "",
        `## Cẩm nang Vibe Code: ${label}`,
        `- [${label}](${SITE_URL}/cam-nang/${group}): ${intro}`,
        ...articles.map((article) => `- [${article.title}](${SITE_URL}${entryHref(article)}): ${article.description}`),
      ];
    }),
  ];
  return new Response(lines.join("\n"), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
