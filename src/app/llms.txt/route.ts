import { listIdeas } from "@/lib/content";
import { SITE_URL } from "@/lib/site";
import { GROUPS, GROUP_KEYS, entries, entryHref } from "@/lib/camnang";

export const dynamic = "force-static";

export function GET() {
  const lines = [
    "# Ngach.app",
    "",
    "> Kho ý tưởng app và SaaS miễn phí bằng tiếng Việt. Mỗi ngách có sản phẩm thật kèm đường dẫn đến website hoặc cửa hàng ứng dụng.",
    "",
    `- [Trang chủ](${SITE_URL}): tìm ý tưởng và khám phá danh mục sản phẩm.`,
    `- [Bắt đầu](${SITE_URL}/bat-dau): quy trình 5 bước từ chọn ngách đến build và ra mắt, kèm bài Cẩm nang nên đọc ở từng bước.`,
    ...(GROUP_KEYS.some((group) => entries(group).length) ? [`- [Cẩm nang Vibe Code](${SITE_URL}/cam-nang): tài liệu tiếng Việt về cách làm app và SaaS.`] : []),
    "",
    "## Ý tưởng",
    ...listIdeas().map((i) => (
      `- [${i.title}](${SITE_URL}/y-tuong/${i.slug}): ${i.tagline} Sản phẩm: ${i.products.map((p) => p.name).join(", ")}.`
    )),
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
    "",
    "## Khác",
    `- [Phương pháp](${SITE_URL}/phuong-phap): cách chọn nguồn và đối chiếu sản phẩm.`,
  ];
  return new Response(lines.join("\n"), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
