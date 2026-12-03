import { describe, expect, it } from "vitest";
import { getProduct, ideaStats, listIdeas, listProducts, parseIdeas, visitRel } from "./content";
import { recordClick, resolveVisit } from "./redirect";
import { getProductBrief } from "./product-briefs";
import { monthlyRevenue, monthlyVisits } from "./format";

describe("content", () => {
  it("includes the new products and a single existing Postiz entry", () => {
    for (const slug of ["postiz", "poppy-ai", "arcads", "topview", "joggai", "crayo", "mindtrip"]) {
      expect(listProducts().filter((p) => p.slug === slug), slug).toHaveLength(1);
    }
  });
  it("every revenue has a source and date", () => {
    for (const p of listProducts()) if (p.revenue) expect(p.revenue.sourceUrl && p.revenue.publishedAt).toBeTruthy();
  });
  it("provides sourced feature descriptions without replacement characters for every product", () => {
    for (const { slug } of listProducts()) {
      const features = getProductBrief(slug)?.features ?? [];
      expect(features.length, slug).toBeGreaterThanOrEqual(2);
      for (const { text, sourceUrl } of features) {
        expect(text, slug).not.toMatch(/[?\uFFFD]/u);
        expect(sourceUrl, slug).toMatch(/^https:\/\//);
      }
    }
  });
  it("rejects duplicate product slugs", () => {
    const idea = listIdeas()[0];
    const dup = { ...listIdeas()[1], products: listIdeas()[1].products.map((p, i) => (i === 0 ? idea.products[0] : p)) };
    expect(() => parseIdeas([idea, dup])).toThrow(/Duplicate product/);
  });
  it("rejects published ideas without products", () => {
    const idea = listIdeas()[0];
    expect(() => parseIdeas([{ ...idea, products: [] }])).toThrow(/at least one product/);
  });
  it("computes top revenue", () => {
    const i = listIdeas()[0];
    expect(ideaStats(i).topRevenue).toBe(Math.max(...i.products.map((p) => p.revenue?.amountUsd ?? 0)));
  });
  it("compares only metrics with compatible reporting units and periods", () => {
    const product = listProducts().find((p) => p.revenue && p.traffic)!;
    expect(monthlyRevenue({ ...product, revenue: { ...product.revenue!, amountUsd: 1200, period: "year" } })).toBe(100);
    expect(monthlyRevenue({ ...product, revenue: { ...product.revenue!, period: "total" } })).toBeNull();
    expect(monthlyVisits({ ...product, traffic: { ...product.traffic!, period: "year" } })).toBeNull();
    expect(monthlyVisits({ ...product, traffic: { ...product.traffic!, unit: "installs" } })).toBeNull();
  });
});

describe("visit redirect", () => {
  const base = getProduct(listProducts()[0].slug)!;
  it("falls back to homepage", () => {
    const v = resolveVisit({ ...base, affiliateUrl: undefined }, "/", "VN")!;
    expect(v.target).toBe(base.homepageUrl);
    expect(v.click.is_affiliate).toBe(false);
    expect(visitRel({ ...base, affiliateUrl: undefined })).not.toContain("sponsored");
  });
  it("prefers affiliate url", () => {
    const p = { ...base, affiliateUrl: "https://example.com/?ref=idealab" };
    expect(resolveVisit(p, "/", null)!.target).toBe(p.affiliateUrl);
    expect(visitRel(p)).toContain("sponsored");
  });
  it("returns null for unknown product", () => {
    expect(resolveVisit(undefined, "/", null)).toBeNull();
  });
  it("ignores non-path referrers", () => {
    expect(resolveVisit(base, "https://evil.com", null)!.click.referrer_path).toBeNull();
  });
  it("does not throw when click insert fails", async () => {
    await expect(recordClick(resolveVisit(base, "/", null)!.click, () => Promise.reject(new Error("db down")))).resolves.toBeUndefined();
  });
});
