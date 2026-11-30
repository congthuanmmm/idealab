import { ideaStats, listIdeas } from "@/lib/content";
import { usd } from "@/lib/format";
import { SITE_URL } from "@/lib/site";

export const dynamic = "force-static";

export function GET() {
  const lines = [
    "# IdeaLab",
    "",
    "> Kho ý tưởng app và SaaS miễn phí bằng tiếng Việt. Mỗi ngách gồm 6 sản phẩm thật kèm traffic hằng tháng và doanh thu đã công bố có nguồn.",
    "",
    "## Ý tưởng",
    ...listIdeas().map((i) => `- [${i.title}](${SITE_URL}/y-tuong/${i.slug}): ${i.tagline} Top 1: ${usd(ideaStats(i).topRevenue)}/tháng. Sản phẩm: ${i.products.map((p) => p.name).join(", ")}.`),
    "",
    "## Khác",
    `- [Phương pháp](${SITE_URL}/phuong-phap): nguồn số liệu traffic và revenue.`,
  ];
  return new Response(lines.join("\n"), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
