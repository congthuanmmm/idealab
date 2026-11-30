import { z } from "zod";

export const PRODUCTS_PER_IDEA = 6;

const traffic = z.object({
  value: z.number().nonnegative(),
  unit: z.enum(["visits", "installs"]),
  period: z.string(),
  source: z.string(),
  sourceUrl: z.string().url().optional(),
  fetchedAt: z.string(),
});

const revenue = z.object({
  amountUsd: z.number().nonnegative(),
  period: z.enum(["month", "year", "total"]),
  publishedAt: z.string(),
  sourceUrl: z.string().url(),
  sourceLabel: z.string(),
});

export const productSchema = z.object({
  slug: z.string().regex(/^[a-z0-9-]+$/),
  name: z.string().min(1),
  tagline: z.string().min(1),
  developer: z.string().optional(),
  kind: z.enum(["app", "saas"]),
  source: z.enum(["trustmrr", "app_store", "google_play", "web"]),
  homepageUrl: z.string().url(),
  affiliateUrl: z.string().url().optional(),
  storeUrls: z.object({ appStore: z.string().url().optional(), googlePlay: z.string().url().optional() }).default({}),
  trustmrrUrl: z.string().url().optional(),
  iconPath: z.string().optional(),
  screenshots: z.array(z.string()).default([]),
  country: z.string().optional(),
  traffic: traffic.optional(),
  revenue: revenue.optional(),
  revenueAllTime: revenue.optional(),
});

export const ideaSchema = z.object({
  slug: z.string().regex(/^[a-z0-9-]+$/),
  status: z.enum(["draft", "published"]),
  title: z.string().min(1),
  tagline: z.string().min(1),
  emoji: z.string().default("💡"),
  color: z.enum(["blue", "green", "pink", "purple", "yellow", "orange"]).default("blue"),
  platform: z.enum(["app", "saas", "both"]),
  monetization: z.array(z.enum(["ads", "iap", "subscription", "one_time"])).min(1),
  devTimeWeeks: z.object({ min: z.number(), max: z.number() }),
  markets: z.array(z.string()).min(1),
  competition: z.enum(["low", "medium", "high"]),
  sections: z.object({ idea: z.string().min(1), audience: z.string().min(1), retention: z.string().min(1) }),
  keywords: z.object({ store: z.array(z.string()), google: z.array(z.string()) }),
  products: z.array(productSchema),
  updatedAt: z.string(),
});

export type Product = z.infer<typeof productSchema>;
export type Idea = z.infer<typeof ideaSchema>;
