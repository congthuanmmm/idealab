import type { Idea } from "./schema";
import type { MarketReport } from "./market-reports";

export const STALE_DAYS = 45;
export const SELECTOR_SOURCE = "nguon=bo-chon-ngach";

export type ClickRow = { product_slug: string; idea_slug: string | null; referrer_path: string | null; country: string | null; is_affiliate: boolean };
export type SelectorRow = { event: "filter" | "open"; idea_slug: string | null };

const bump = (m: Map<string, number>, k: string) => m.set(k, (m.get(k) ?? 0) + 1);
const top = (m: Map<string, number>, n = Infinity) =>
  [...m].map(([key, count]) => ({ key, count })).sort((a, b) => b.count - a.count || a.key.localeCompare(b.key)).slice(0, n);

export function aggregateClicks(rows: ClickRow[]) {
  const product = new Map<string, number>();
  const idea = new Map<string, number>();
  const country = new Map<string, number>();
  const source = new Map<string, number>();
  let affiliate = 0;
  let fromSelector = 0;
  for (const r of rows) {
    bump(product, r.product_slug);
    if (r.idea_slug) bump(idea, r.idea_slug);
    bump(country, r.country || "Không rõ");
    const path = r.referrer_path?.split("?")[0] || "Trực tiếp";
    bump(source, path);
    if (r.is_affiliate) affiliate++;
    if (r.referrer_path?.includes(SELECTOR_SOURCE)) fromSelector++;
  }
  return { total: rows.length, affiliate, fromSelector, product, byProduct: top(product), byIdea: top(idea), byCountry: top(country), bySource: top(source) };
}

export function aggregateSelector(rows: SelectorRow[]) {
  const opens = new Map<string, number>();
  let filters = 0;
  let open = 0;
  for (const r of rows) {
    if (r.event === "filter") filters++;
    else if (r.idea_slug) {
      open++;
      bump(opens, r.idea_slug);
    }
  }
  return { filters, opens: open, topIdeas: top(opens) };
}

export const daysBetween = (fromIso: string, today: string) => Math.floor((Date.parse(today) - Date.parse(fromIso)) / 864e5);

type CamNangLike = { group: string; slug: string; title: string; status: "published" | "draft" };

export function contentHealth(
  ideas: Idea[],
  camNang: CamNangLike[],
  reports: (slug: string) => MarketReport | null,
  today: string,
) {
  const published = ideas.filter((i) => i.status === "published");
  const products = published.flatMap((idea) => idea.products.map((p) => ({ p, idea })));
  type Stale = { slug: string; name: string; idea: string; ideaTitle: string; fetchedAt: string | null; age: number | null };
  const staleTraffic = products.flatMap(({ p, idea }): Stale[] => {
    if (!p.traffic) return [{ slug: p.slug, name: p.name, idea: idea.slug, ideaTitle: idea.title, fetchedAt: null, age: null }];
    const age = daysBetween(p.traffic.fetchedAt, today);
    return age > STALE_DAYS ? [{ slug: p.slug, name: p.name, idea: idea.slug, ideaTitle: idea.title, fetchedAt: p.traffic.fetchedAt, age }] : [];
  });
  const noRevenue = products.filter(({ p }) => !p.revenue && !p.revenueAllTime).map(({ p, idea }) => ({ slug: p.slug, name: p.name, idea: idea.slug, ideaTitle: idea.title }));
  const reportIssues = published.flatMap((idea) => {
    const r = reports(idea.slug);
    if (!r) return [{ idea: idea.slug, title: idea.title, issue: "Thiếu báo cáo", checkedAt: null as string | null }];
    return daysBetween(r.checkedAt, today) > STALE_DAYS ? [{ idea: idea.slug, title: idea.title, issue: "Báo cáo cũ", checkedAt: r.checkedAt as string | null }] : [];
  });
  const groups = new Map<string, number>();
  for (const e of camNang) if (e.status === "published") bump(groups, e.group);
  return {
    published: published.length,
    drafts: ideas.length - published.length,
    products: products.length,
    affiliate: products.filter(({ p }) => p.affiliateUrl).length,
    staleTraffic,
    noRevenue,
    reportIssues,
    camNangPublished: camNang.filter((e) => e.status === "published").length,
    camNangDrafts: camNang.filter((e) => e.status === "draft").map(({ group, slug, title }) => ({ group, slug, title })),
    camNangByGroup: top(groups),
  };
}
