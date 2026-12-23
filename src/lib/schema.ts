import { z } from "zod";

const webUrl = z.url({ protocol: /^https?$/ });
const month = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/);

const traffic = z.object({
  value: z.number().nonnegative(),
  unit: z.enum(["visits", "installs"]),
  period: z.string(),
  measuredMonth: month.optional(),
  source: z.string(),
  sourceUrl: webUrl.optional(),
  fetchedAt: z.iso.date(),
});

const revenue = z.object({
  amountUsd: z.number().nonnegative(),
  period: z.enum(["month", "year", "total"]),
  measuredMonth: month.optional(),
  publishedAt: z.iso.date(),
  sourceUrl: webUrl,
  sourceLabel: z.string(),
});

export const productSchema = z.object({
  slug: z.string().regex(/^[a-z0-9-]+$/),
  name: z.string().min(1),
  tagline: z.string().min(1),
  developer: z.string().optional(),
  kind: z.enum(["app", "saas"]),
  source: z.enum(["app_store", "google_play", "web"]),
  homepageUrl: webUrl,
  affiliateUrl: webUrl.optional(),
  storeUrls: z.object({ appStore: webUrl.optional(), googlePlay: webUrl.optional() }).default({}),
  storeMetrics: z.object({
    ios: z.object({
      stars: z.number().min(1).max(5),
      ratingCountDisplay: z.string().regex(/^\d+(?:[.,]\d+)?[KMB]?$/),
      country: z.string().regex(/^[A-Z]{2}$/),
      observedAt: z.iso.date(),
      sourceAge: z.string().optional(),
    }).optional(),
    android: z.object({
      downloadTier: z.string().regex(/^\d+(?:[.,]\d+)?[KMB]?\+$/).optional(),
      stars: z.number().min(1).max(5).optional(),
      reviewCountDisplay: z.string().regex(/^\d+(?:[.,]\d+)?[KMB]?$/).optional(),
      locale: z.string().optional(),
      observedAt: z.iso.date(),
      sourceAge: z.string().optional(),
    }).optional(),
  }).optional(),
  iconPath: z.string().optional(),
  screenshots: z.array(z.string()).default([]),
  country: z.string().optional(),
  traffic: traffic.optional(),
  trafficReference: z.object({
    url: webUrl,
    month: month.optional(),
  }).optional(),
  revenue: revenue.optional(),
  revenueAllTime: revenue.optional(),
  revenueObservations: z.array(z.object({
    kind: z.enum(["revenue", "mrr", "arr"]),
    amount: z.number().nonnegative(),
    currency: z.enum(["USD", "EUR"]),
    qualifier: z.enum(["approximate", "at_least"]).optional(),
    periodLabel: z.string().min(1),
    sourceLabel: z.string().min(1),
    sourceUrl: webUrl,
  })).optional(),
  // Detail-only observations have no monthly ranking semantics.
  revenueDetails: z.array(z.object({
    kind: z.enum(["revenue", "mrr", "arr"]),
    amount: z.number().nonnegative(),
    currency: z.enum(["USD", "EUR"]),
    periodLabel: z.string().min(1),
    sourceLabel: z.string().min(1),
    sourceUrl: webUrl,
    checkedAt: z.iso.date(),
    estimate: z.boolean(),
  })).optional(),
  research: z.object({
    launch: z.string(),
    launchUrl: webUrl,
    programUrl: webUrl.optional(),
    mvp: z.string(),
  }).optional(),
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
  devTimeWeeks: z.object({ min: z.number().nonnegative(), max: z.number().nonnegative() })
    .refine(({ min, max }) => min <= max, "Minimum build time must not exceed maximum"),
  markets: z.array(z.string()).min(1),
  competition: z.enum(["low", "medium", "high"]),
  sections: z.object({ idea: z.string().min(1), audience: z.string().min(1), retention: z.string().min(1) }),
  keywords: z.object({ store: z.array(z.string()), google: z.array(z.string()) }),
  products: z.array(productSchema),
  updatedAt: z.iso.date(),
}).refine(({ status, products }) => status !== "published" || products.length > 0, {
  path: ["products"],
  message: "A published idea must have at least one product",
});

export type Product = z.infer<typeof productSchema>;
export type Idea = z.infer<typeof ideaSchema>;
