import { describe, expect, it } from "vitest";
import { aggregateClicks, aggregateSelector, contentHealth } from "./admin-stats";
import type { Idea } from "./schema";

const click = (o: Partial<Parameters<typeof aggregateClicks>[0][number]> = {}) => ({ product_slug: "a", idea_slug: "i1", referrer_path: null, country: "VN", is_affiliate: false, ...o });

describe("aggregateClicks", () => {
  it("counts by product, idea, country and source, and flags selector traffic", () => {
    const r = aggregateClicks([
      click(),
      click({ product_slug: "b", is_affiliate: true, country: null }),
      click({ referrer_path: "/y-tuong/i1?nguon=bo-chon-ngach" }),
      click({ referrer_path: "/y-tuong/i1" }),
    ]);
    expect(r.total).toBe(4);
    expect(r.affiliate).toBe(1);
    expect(r.fromSelector).toBe(1);
    expect(r.byProduct[0]).toEqual({ key: "a", count: 3 });
    expect(r.byCountry.map((c) => c.key)).toEqual(["VN", "Không rõ"]);
    expect(r.bySource[0]).toEqual({ key: "/y-tuong/i1", count: 2 });
  });
});

describe("aggregateSelector", () => {
  it("separates filters from opens and ranks opened niches", () => {
    const r = aggregateSelector([
      { event: "filter", idea_slug: null },
      { event: "open", idea_slug: "x" },
      { event: "open", idea_slug: "y" },
      { event: "open", idea_slug: "x" },
    ]);
    expect(r).toEqual({ filters: 1, opens: 3, topIdeas: [{ key: "x", count: 2 }, { key: "y", count: 1 }] });
  });
});

const product = (slug: string, extra: object = {}) => ({ slug, name: slug, tagline: "t", kind: "saas", source: "web", homepageUrl: "https://e.com", storeUrls: {}, screenshots: [], ...extra });
const idea = (slug: string, status: "published" | "draft", products: object[]) => ({ slug, status, title: slug, products }) as unknown as Idea;
const traffic = (fetchedAt: string) => ({ value: 1, unit: "visits", period: "month", source: "s", fetchedAt });
const revenue = { amountUsd: 1, period: "month", publishedAt: "2026-12-01", sourceUrl: "https://e.com", sourceLabel: "x" };

describe("contentHealth", () => {
  const today = "2026-12-14";
  const ideas = [
    idea("one", "published", [product("fresh", { traffic: traffic("2026-12-01"), revenue, affiliateUrl: "https://a.com" }), product("old", { traffic: traffic("2026-10-01") }), product("none")]),
    idea("two", "published", [product("p", { traffic: traffic("2026-12-10"), revenueAllTime: revenue })]),
    idea("three", "draft", []),
  ];
  const reports = (slug: string) => (slug === "one" ? ({ checkedAt: "2026-12-06" } as never) : slug === "two" ? ({ checkedAt: "2026-09-01" } as never) : null);
  const cam = [
    { group: "huong-dan", slug: "a", title: "A", status: "published" as const },
    { group: "huong-dan", slug: "b", title: "B", status: "draft" as const },
  ];
  const h = contentHealth(ideas, cam, reports, today);

  it("counts catalog size", () => {
    expect([h.published, h.drafts, h.products, h.affiliate]).toEqual([2, 1, 4, 1]);
  });
  it("flags stale or missing traffic", () => {
    expect(h.staleTraffic.map((s) => s.slug)).toEqual(["old", "none"]);
    expect(h.staleTraffic[0].age).toBe(74);
  });
  it("flags products without any revenue", () => {
    expect(h.noRevenue.map((r) => r.slug)).toEqual(["old", "none"]);
  });
  it("flags niches with old reports", () => {
    expect(h.reportIssues).toEqual([{ idea: "two", title: "two", issue: "Báo cáo cũ", checkedAt: "2026-09-01" }]);
  });
  it("counts Cẩm nang by status", () => {
    expect(h.camNangPublished).toBe(1);
    expect(h.camNangDrafts).toEqual([{ group: "huong-dan", slug: "b", title: "B" }]);
  });
});
