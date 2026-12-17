import fs from "node:fs";
import path from "node:path";
import { z } from "zod";
import { ideaSchema, productSchema, type Idea, type Product } from "./schema";
import { monthlyRevenue as knownMonthlyRevenue, monthlyVisits } from "./format";

const DIR = path.join(process.cwd(), "content", "ideas");

export function parseIdeas(raw: unknown[]): Idea[] {
  const ideas = raw.map((r, i) => {
    const res = ideaSchema.safeParse(r);
    if (!res.success) throw new Error(`Idea #${i} invalid: ${res.error.message}`);
    return res.data;
  });
  const ideaSlugs = new Set<string>();
  const productSlugs = new Set<string>();
  for (const idea of ideas) {
    if (ideaSlugs.has(idea.slug)) throw new Error(`Duplicate idea slug ${idea.slug}`);
    ideaSlugs.add(idea.slug);
    for (const p of idea.products) {
      if (productSlugs.has(p.slug)) throw new Error(`Duplicate product slug ${p.slug}`);
      productSlugs.add(p.slug);
    }
  }
  return ideas;
}

let cache: Idea[] | null = null;

function load(): Idea[] {
  if (cache) return cache;
  const files = fs.readdirSync(DIR).filter((f) => f.endsWith(".json")).sort();
  cache = parseIdeas(files.map((f) => JSON.parse(fs.readFileSync(path.join(DIR, f), "utf8"))));
  const previewPath = process.env.IDEA_LOCAL_TRAFFIC_PREVIEW;
  if (process.env.NODE_ENV === "development" && previewPath) {
    const previewSchema = z.record(z.string(), productSchema.shape.traffic.unwrap());
    const preview = previewSchema.parse(JSON.parse(fs.readFileSync(previewPath, "utf8")));
    cache = cache.map((idea) => ({
      ...idea,
      products: idea.products.map((product) => {
        const traffic = preview[product.slug];
        return traffic ? { ...product, traffic } : product;
      }),
    }));
  }
  return cache;
}

export type ProductWithIdea = Product & { idea: Pick<Idea, "slug" | "title" | "emoji"> };

export function listAllIdeas(): Idea[] {
  return load();
}

export function listIdeas(): Idea[] {
  return load().filter((i) => i.status === "published");
}

export function getIdea(slug: string): Idea | undefined {
  return listIdeas().find((i) => i.slug === slug);
}

export function listProducts(): ProductWithIdea[] {
  return listIdeas().flatMap((idea) =>
    idea.products.map((p) => ({ ...p, idea: { slug: idea.slug, title: idea.title, emoji: idea.emoji } })),
  );
}

export function getProduct(slug: string): ProductWithIdea | undefined {
  return listProducts().find((p) => p.slug === slug);
}

export function monthlyRevenue(p: Product): number {
  return knownMonthlyRevenue(p) ?? 0;
}

export function ideaStats(idea: Idea) {
  const revenues = idea.products.map(monthlyRevenue);
  const traffic = idea.products.map(monthlyVisits).filter((value) => value !== null);
  const top = [...idea.products].sort((a, b) => monthlyRevenue(b) - monthlyRevenue(a))[0];
  return { topRevenue: Math.max(0, ...revenues), totalRevenue: revenues.reduce((a, b) => a + b, 0), totalTraffic: traffic.reduce((a, b) => a + b, 0), visitCoverage: traffic.length, top };
}

export { visitHref, visitRel } from "./links";
