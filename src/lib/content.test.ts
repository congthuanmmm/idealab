import { describe, expect, it } from "vitest";
import { existsSync } from "node:fs";
import { getProduct, ideaStats, listIdeas, listProducts, parseIdeas, visitRel } from "./content";
import { recordClick, resolveVisit } from "./redirect";
import { getProductBrief } from "./product-briefs";
import { monthlyRevenue, monthlyVisits } from "./format";
import { revenueComparableUsd } from "./product-metrics";

describe("content", () => {
  it("includes the new products and a single existing Postiz entry", () => {
    for (const slug of ["postiz", "poppy-ai", "arcads", "topview", "joggai", "crayo", "mindtrip", "youform", "napkin-ai", "wanderboat", "studley", "focumon", "t3-chat", "kuse", "storyshort", "laper", "geosports", "sheets-resume", "llm-gateway", "voicenotes", "flora-ai"]) {
      expect(listProducts().filter((p) => p.slug === slug), slug).toHaveLength(1);
    }
  });
  it("ships only the reviewed catalog sources for the migration", () => {
    const products = listProducts();
    expect(listIdeas()).toHaveLength(32);
    expect(products).toHaveLength(89);
    for (const product of products) {
      const { revenueDetails, ...rankable } = product;
      expect(JSON.stringify(rankable), product.slug).not.toMatch(/trustmrr/i);
      for (const item of revenueDetails ?? []) {
        if (/trustmrr/i.test(item.sourceLabel)) {
          expect(item.sourceLabel).toContain("TrustMRR (nguồn dự phòng)");
          expect(item.sourceUrl).toMatch(/^https:\/\/trustmrr\.com\/startup\//);
        }
      }
      expect(product.revenueAllTime, product.slug).toBeUndefined();
      expect(product.iconPath, product.slug).toBeTruthy();
      expect(existsSync(`public${product.iconPath}`), product.slug).toBe(true);
    }
    expect(products.filter((p) => p.trafficReference)).toHaveLength(82);
    expect(products.filter((p) => p.trafficReference?.month)).toHaveLength(62);
    expect(products.filter((p) => p.storeMetrics?.ios)).toHaveLength(20);
    expect(products.filter((p) => p.storeMetrics?.android)).toHaveLength(19);
    expect(products.filter((p) => p.revenue).map((p) => p.slug).sort()).toEqual(["datafast", "shipfast"]);
    expect(products.filter((p) => p.revenue || p.revenueObservations?.length)).toHaveLength(47);
    expect(products.reduce((count, p) => count + Number(Boolean(p.revenue)) + (p.revenueObservations?.length ?? 0), 0)).toBe(55);
    for (const slug of ["mindtrip", "joggai", "house-goals", "chatwith"]) {
      expect(getProduct(slug)?.revenueObservations, slug).toBeUndefined();
    }
    expect(getProduct("liinks")?.revenueObservations).toMatchObject([
      { kind: "mrr", amount: 31000, currency: "USD", qualifier: "at_least" },
    ]);
    expect(getProduct("nutria-9e3eaa")?.revenueObservations).toMatchObject([
      { kind: "revenue", amount: 30000, currency: "EUR" },
    ]);
    expect(getProduct("nutria-9e3eaa")).toMatchObject({ name: "Calyra", developer: "Nutria SAS" });
  });
  it("publishes sourced web traffic with explicit coverage and measurement periods", () => {
    const products = listProducts();
    const traffic = products.flatMap((product) => product.traffic ? [product.traffic] : []);
    expect(traffic).toHaveLength(68);
    expect(traffic.filter((item) => item.measuredMonth)).toHaveLength(57);
    expect(products.filter((product) => monthlyVisits(product) !== null)).toHaveLength(57);
    for (const item of traffic) {
      expect(item.unit).toBe("visits");
      expect(item.value).toBeGreaterThan(0);
      expect(item.sourceUrl).toMatch(/^https:\/\//);
      expect(item.period).toBe(item.measuredMonth ? "month" : "unknown");
    }
    expect(getProduct("datafast")?.traffic).toMatchObject({ value: 176500, measuredMonth: "2026-11" });
    expect(getProduct("trackai")?.traffic).toMatchObject({ value: 10800, period: "month", measuredMonth: "2026-11" });
  });
  it("keeps new historical and fallback revenue details outside numeric rankings", () => {
    expect(listProducts().filter((p) => p.revenueDetails?.length)).toHaveLength(39);
    const open = getProduct("openalternative")!;
    expect(open.revenueDetails?.[0]).toMatchObject({ amount: 57361, kind: "revenue" });
    expect(revenueComparableUsd(open)).toBeNull();
    expect(getProduct("kuse")?.revenueDetails?.[0]).toMatchObject({ kind: "arr", amount: 9000000 });
    expect(getProduct("storyshort")?.revenueDetails?.[0]).toMatchObject({ kind: "revenue", amount: 20000 });
    for (const slug of ["kuse", "storyshort", "laper", "llm-gateway", "sheets-resume", "voicenotes"]) expect(revenueComparableUsd(getProduct(slug)!)).toBeNull();
    expect(getProduct("studley")?.storeMetrics).toMatchObject({
      ios: { stars: 4.7, ratingCountDisplay: "4.8K", country: "US" },
      android: { stars: 4.6, reviewCountDisplay: "114K", downloadTier: "1M+" },
    });
    for (const p of listProducts().filter((p) => p.revenueDetails?.length)) {
      expect(revenueComparableUsd(p)).toBe(revenueComparableUsd({ ...p, revenueDetails: undefined }));
    }
    expect(getProduct("wanderboat")?.storeMetrics?.android).toMatchObject({
      stars: 4.1, reviewCountDisplay: "419", downloadTier: "100K+",
    });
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
    const product = listProducts()[0];
    const revenue = {
      amountUsd: 1200,
      publishedAt: "2026-12-01",
      sourceUrl: "https://example.com/revenue",
      sourceLabel: "Fixture",
    };
    const traffic = { value: 100, source: "Fixture", fetchedAt: "2026-12-01" };
    expect(monthlyRevenue({ ...product, revenue: { ...revenue, period: "year" } })).toBe(100);
    expect(monthlyRevenue({ ...product, revenue: { ...revenue, period: "total" } })).toBeNull();
    expect(monthlyVisits({ ...product, traffic: { ...traffic, unit: "visits", period: "year" } })).toBeNull();
    expect(monthlyVisits({ ...product, traffic: { ...traffic, unit: "installs", period: "month" } })).toBeNull();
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
