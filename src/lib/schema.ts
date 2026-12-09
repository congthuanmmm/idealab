import { z } from "zod";

const webUrl = z.url({ protocol: /^https?$/ });

const traffic = z.object({
  value: z.number().nonnegative(),
  unit: z.enum(["visits", "installs"]),
  period: z.string(),
  measuredMonth: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/).optional(),
  source: z.string(),
  sourceUrl: webUrl.optional(),
  fetchedAt: z.iso.date(),
});

const revenue = z.object({
  amountUsd: z.number().nonnegative(),
  period: z.enum(["month", "year", "total"]),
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
  source: z.enum(["trustmrr", "app_store", "google_play", "web"]),
  homepageUrl: webUrl,
  affiliateUrl: webUrl.optional(),
  storeUrls: z.object({ appStore: webUrl.optional(), googlePlay: webUrl.optional() }).default({}),
  trustmrrUrl: webUrl.optional(),
  iconPath: z.string().optional(),
  screenshots: z.array(z.string()).default([]),
  country: z.string().optional(),
  traffic: traffic.optional(),
  revenue: revenue.optional(),
  revenueAllTime: revenue.optional(),
  research: z.object({
    launch: z.string(),
    launchUrl: webUrl,
    programUrl: webUrl,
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
