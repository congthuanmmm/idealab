import { describe, expect, it } from "vitest";
import { getCollection, listCollections } from "./collections";

describe("SEO/GEO collections", () => {
  it("generates distinct, non-thin collections backed by live catalog data", () => {
    const collections = listCollections();
    expect(collections).toHaveLength(8);

    const slugs = new Set(collections.map((c) => c.slug));
    expect(slugs.size).toBe(collections.length);

    for (const collection of collections) {
      expect(getCollection(collection.slug)?.title).toBe(collection.title);
      expect(collection.lead.length).toBeGreaterThan(80);
      expect(collection.faq.length).toBeGreaterThanOrEqual(1);
      if (collection.mode === "products") {
        expect(collection.products.length, collection.slug).toBeGreaterThanOrEqual(8);
      } else {
        expect(collection.ideas.length, collection.slug).toBeGreaterThanOrEqual(4);
      }
    }
  });

  it("omits the four removed observations from public revenue rankings", () => {
    const revenue = getCollection("saas-app-co-revenue-cong-bo");
    expect(revenue?.mode).toBe("products");
    if (revenue?.mode === "products") {
      expect(revenue.products).toHaveLength(47);
      expect(revenue.products.map((p) => p.slug)).not.toContain("mindtrip");
      expect(revenue.products.map((p) => p.slug)).not.toContain("joggai");
    }
  });
});
