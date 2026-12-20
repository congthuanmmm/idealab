import fs from "node:fs";
import path from "node:path";
import { z } from "zod";

export const GROUPS = {
  "thuat-ngu": { label: "Thuật ngữ", kicker: "Thuật ngữ", intro: "Giải thích ngắn gọn các khái niệm hay gặp khi tự làm app và SaaS bằng AI: MCP, spec, MVP, ICP, x402, GEO..." },
  "huong-dan": { label: "Hướng dẫn", kicker: "Hướng dẫn", intro: "Các bước làm thực tế, từ tìm ý tưởng, viết spec, build MVP, đưa lên mạng, thu tiền tới phân phối sản phẩm." },
  "hoi-dap": { label: "Hỏi đáp", kicker: "Hỏi đáp", intro: "Câu trả lời thẳng cho những thắc mắc phổ biến của người mới vibe code." },
} as const;
export type Group = keyof typeof GROUPS;
export const GROUP_KEYS = Object.keys(GROUPS) as Group[];
export const isGroup = (g: string): g is Group => Object.hasOwn(GROUPS, g);

const img = z.object({
  src: z.string().startsWith("/"),
  alt: z.string().min(1),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  caption: z.string().optional(),
  credit: z.string().optional(),
  creditUrl: z.string().url().optional(),
});
export type Img = z.infer<typeof img>;

export const entrySchema = z.object({
  status: z.enum(["published", "draft"]),
  title: z.string().min(1),
  description: z.string().min(1),
  answer: z.string().min(1),
  updated: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  cover: img.optional(),
  sections: z.array(z.object({ heading: z.string().min(1), paragraphs: z.array(z.string()).optional(), bullets: z.array(z.string()).optional(), image: img.optional() })).min(1),
  table: z.object({ columns: z.array(z.string()), rows: z.array(z.array(z.string())) }).optional(),
  faq: z.array(z.object({ q: z.string(), a: z.string() })).default([]),
  sources: z.array(z.object({ label: z.string(), url: z.string().url() })).default([]),
  related: z.array(z.string()).default([]),
  ideas: z.array(z.string()).default([]),
});
export type Entry = z.infer<typeof entrySchema> & { group: Group; slug: string };

const ROOT = path.join(process.cwd(), "content", "cam-nang");

export function loadGroup(group: Group, root = ROOT): Entry[] {
  const dir = path.join(root, group);
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".json"))
    .map((f) => ({ ...entrySchema.parse(JSON.parse(fs.readFileSync(path.join(dir, f), "utf8"))), group, slug: f.slice(0, -5) }));
}

const cache = new Map<Group, Entry[]>();
export function entries(group: Group): Entry[] {
  let list = cache.get(group);
  if (!list) {
    list = loadGroup(group).filter((e) => e.status === "published").sort((a, b) => a.title.localeCompare(b.title, "vi"));
    cache.set(group, list);
  }
  return list;
}

export const thumbSrc = (src: string) => src.replace(/\.webp$/, "-thumb.webp");
export const entry = (group: Group, slug: string) => entries(group).find((e) => e.slug === slug);
export const allEntries = () => GROUP_KEYS.flatMap(entries);
export const entryHref = (e: { group: Group; slug: string }) => `/cam-nang/${e.group}/${e.slug}`;

export function relatedEntries(e: Entry): Entry[] {
  return e.related.flatMap((r) => {
    const [g, s] = r.split("/");
    const hit = isGroup(g) ? entry(g, s) : undefined;
    return hit ? [hit] : [];
  });
}

export const entriesForIdea = (ideaSlug: string) => allEntries().filter((e) => e.ideas.includes(ideaSlug));
