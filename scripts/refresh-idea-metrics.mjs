import { readFile, readdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { parseArgs } from "node:util";
import { isDeepStrictEqual } from "node:util";
import { z } from "zod";
import { productSchema, ideaSchema } from "../src/lib/schema.ts";

const { values } = parseArgs({
  options: {
    "dry-run": { type: "boolean" },
    input: { type: "string" },
    report: { type: "string" },
  },
});

const today = new Date().toISOString().slice(0, 10);
const date = z.iso.date().refine((value) => value <= today, "Observation date is in the future");
const sourceUrl = z.url({ protocol: /^https$/ }).refine((value) => {
  const url = new URL(value);
  return !url.username && !url.password;
}, "Source URL must be public").refine((value) => {
  const host = new URL(value).hostname.replace(/\.$/, "");
  return host !== "trustmrr.com" && !host.endsWith(".trustmrr.com");
}, "TrustMRR observations are no longer accepted");
const sourceLabel = z.string().trim().min(1).refine(
  (label) => !/trust[\s-]*mrr/i.test(label),
  "TrustMRR observations are no longer accepted",
);
const metricSchemas = {
  traffic: productSchema.shape.traffic.unwrap().extend({
    source: sourceLabel,
    sourceUrl,
    fetchedAt: date,
    period: z.string().trim().min(1),
  }),
  revenue: productSchema.shape.revenue.unwrap().extend({
    sourceLabel,
    sourceUrl,
    publishedAt: date,
  }),
};

async function readFeed() {
  if (values.input) return JSON.parse(await readFile(values.input, "utf8"));
  const configuredUrl = process.env.IDEA_METRICS_FEED_URL;
  if (!configuredUrl) throw new Error("Set IDEA_METRICS_FEED_URL to an approved HTTPS feed or pass --input");
  const url = new URL(configuredUrl);
  if (url.protocol !== "https:" || url.username || url.password) {
    throw new Error("Use an HTTPS feed URL without embedded credentials");
  }
  const token = process.env.IDEA_METRICS_FEED_TOKEN;
  const response = await fetch(url, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    redirect: "error",
    signal: AbortSignal.timeout(30_000),
  }).catch(() => { throw new Error("Could not connect to the configured metrics feed"); });
  if (!response.ok) throw new Error(`Metrics feed returned HTTP ${response.status}`);
  return response.json().catch(() => { throw new Error("Metrics feed did not return valid JSON"); });
}

const rows = z.array(z.object({ slug: z.string().regex(/^[a-z0-9-]+$/) }).passthrough()).parse(await readFeed());
if (rows.length === 0) throw new Error("Metrics feed is empty");
const feed = new Map();
for (const row of rows) {
  if (feed.has(row.slug)) throw new Error(`Duplicate feed product: ${row.slug}`);
  feed.set(row.slug, row);
}

const directory = join(process.cwd(), "content", "ideas");
const files = (await readdir(directory)).filter((name) => name.endsWith(".json")).sort();
const ideaSlugs = new Set();
const productSlugs = new Set();
const updates = [];
const warnings = [];
const writes = [];
let hasPublishedMatch = false;

for (const name of files) {
  const path = join(directory, name);
  const raw = await readFile(path, "utf8");
  const idea = JSON.parse(raw);
  ideaSchema.parse(idea);
  if (ideaSlugs.has(idea.slug)) throw new Error(`Duplicate idea: ${idea.slug}`);
  ideaSlugs.add(idea.slug);
  let changed = false;
  for (const product of idea.products) {
    if (productSlugs.has(product.slug)) throw new Error(`Duplicate catalog product: ${product.slug}`);
    productSlugs.add(product.slug);
    if (idea.status !== "published") continue;
    const row = feed.get(product.slug);
    if (row) hasPublishedMatch = true;
    for (const [metric, schema] of Object.entries(metricSchemas)) {
      const parsed = schema.safeParse(row?.[metric]);
      if (!parsed.success) {
        warnings.push(`${product.slug} / ${metric}: ${row?.[metric] == null ? "no observation" : "invalid observation"}`);
        continue;
      }
      const next = parsed.data;
      const previous = product[metric];
      if (previous && isDeepStrictEqual(next, schema.safeParse(previous).data)) continue;
      const dateKey = metric === "traffic" ? "fetchedAt" : "publishedAt";
      // Existing selectors and labels compare values in the same unit and period.
      if (next.period !== "month" || (metric === "traffic" && next.unit !== "visits")
        || (previous && (previous.period !== next.period || previous.unit !== next.unit))) {
        warnings.push(`${product.slug} / ${metric}: incompatible unit or reporting period`);
        continue;
      }
      if (previous?.[dateKey] && previous[dateKey] >= next[dateKey]) {
        warnings.push(`${product.slug} / ${metric}: stale or conflicting observation`);
        continue;
      }
      product[metric] = metric === "revenue" ? next : { ...previous, ...next };
      updates.push(`${product.slug} / ${metric} (${next[dateKey]})`);
      changed = true;
    }
  }
  if (changed) {
    idea.updatedAt = today;
    ideaSchema.parse(idea);
    const eol = raw.includes("\r\n") ? "\r\n" : "\n";
    writes.push([path, (JSON.stringify(idea, null, 2) + "\n").replaceAll("\n", eol)]);
  }
}

if (!hasPublishedMatch) throw new Error("No metrics feed rows match a product in a published idea");

for (const slug of feed.keys()) {
  if (!productSlugs.has(slug)) warnings.push(`${slug}: unknown catalog product`);
}

const report = [
  "# Báo cáo cập nhật dữ liệu IdeaLab",
  "",
  `Ngày chạy (UTC): ${today}`,
  `Số quan sát mới: ${updates.length}`,
  "",
  "## Chỉ số cập nhật",
  "",
  ...(updates.length ? updates.map((item) => `- ${item}`) : ["Không có thay đổi."]),
  "",
  "## Chỉ số giữ nguyên do thiếu dữ liệu hoặc lỗi",
  "",
  ...(warnings.length ? warnings.map((item) => `- ${item}`) : ["Không có cảnh báo."]),
  "",
].join("\n");

if (!values["dry-run"]) {
  for (const [path, data] of writes) await writeFile(path, data, "utf8");
}
if (values.report) await writeFile(values.report, report, "utf8");
console.log(report);
