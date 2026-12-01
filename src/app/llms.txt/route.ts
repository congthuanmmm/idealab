import { ideaStats, listIdeas } from "@/lib/content";
import { usd } from "@/lib/format";
import { SITE_URL } from "@/lib/site";
import { GROUPS, GROUP_KEYS, entries, entryHref } from "@/lib/camnang";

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
    ...GROUP_KEYS.flatMap((g) => (entries(g).length ? ["", `## Cẩm nang Vibe Code: ${GROUPS[g].label}`, ...entries(g).map((e) => `- [${e.title}](${SITE_URL}${entryHref(e)}): ${e.description}`)] : [])),
    "",
    "## Khác",
    `- [Phương pháp](${SITE_URL}/phuong-phap): nguồn số liệu traffic và revenue.`,
  ];
  return new Response(lines.join("\n"), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
