import { z } from "zod";
import reports from "../../content/market-reports.json";

const assessment = z.object({
  scope: z.string().min(1),
  method: z.string().min(1),
  criteria: z.array(z.object({
    name: z.string().min(1),
    score: z.number().int().min(0).max(2),
    reason: z.string().min(1),
  })).length(4),
});

export const marketReportSchema = z.object({
  checkedAt: z.iso.date(),
  teaser: z.string().min(1).optional(),
  verdict: z.enum(["mvp", "validate", "skip"]),
  summary: z.string().min(30),
  competitors: z.array(z.object({
    name: z.string().min(1),
    price: z.string().min(1),
    angle: z.string().min(1),
    sourceUrl: z.url({ protocol: /^https?$/ }),
  })).min(1),
  demand: z.string().min(20),
  entry: z.string().min(20),
  risks: z.string().min(20),
  validation: z.string().min(20),
  sizing: z.object({
    population: z.string().min(1),
    tam: z.string().min(1),
    sam: z.string().min(1),
    som: z.string().min(1),
    estimate: z.object({
      scope: z.string().min(1),
      populationBase: z.number().int().positive(),
      needShare: z.tuple([z.number().min(0).max(1), z.number().min(0).max(1)]),
      eligibilityShare: z.number().min(0).max(1),
      serviceableShare: z.number().min(0).max(1),
      qualifiedProspects: z.number().int().positive(),
      conversion: z.tuple([z.number().min(0).max(1), z.number().min(0).max(1)]),
      price: z.number().positive(),
      currency: z.enum(["VND", "USD"]),
      oneTimePurchase: z.boolean().optional(),
    }).optional(),
    scenario: z.object({
      customers: z.number().int().positive(),
      usdPerCustomer: z.number().positive(),
    }).optional(),
  }),
  rejectedNumbers: z.string().min(1),
  gap: assessment.optional(),
  buildDifficulty: assessment.optional(),
  deepDive: z.object({
    timing: z.array(z.object({ title: z.string(), detail: z.string() })).min(1),
    teardown: z.array(z.object({ title: z.string(), detail: z.string() })).min(1),
    opportunities: z.array(z.object({ title: z.string(), evidence: z.string(), decision: z.string() })).min(1),
    economics: z.string().min(1),
  }).optional(),
  sources: z.array(z.object({
    claim: z.string().min(1),
    sourceUrl: z.url({ protocol: /^https?$/ }),
    label: z.enum(["confirmed", "secondary", "vendor-claimed"]),
    checkedAt: z.iso.date(),
  })).min(1),
});

export type MarketReport = z.infer<typeof marketReportSchema>;

const catalog = z.record(z.string(), marketReportSchema).parse(reports);

export function getMarketReport(slug: string): MarketReport | null {
  return Object.hasOwn(catalog, slug) ? catalog[slug] : null;
}
