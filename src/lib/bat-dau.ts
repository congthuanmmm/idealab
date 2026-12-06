import fs from "node:fs";
import path from "node:path";
import { z } from "zod";
import { entry, isGroup, type Entry } from "./camnang";

const ref = z.string().regex(/^[a-z-]+\/[a-z0-9]+(-[a-z0-9]+)*$/);

export const guideSchema = z.object({
  title: z.string().min(1),
  description: z.string().min(1),
  intro: z.string().min(1),
  steps: z
    .array(
      z.object({
        id: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/),
        title: z.string().min(1),
        summary: z.string().min(1),
        actions: z.array(z.object({ label: z.string(), href: z.string().startsWith("/"), note: z.string().optional() })),
        must: ref,
        more: z.array(ref).max(4),
        carry: z.array(z.string()).optional(),
      }),
    )
    .min(1),
});
export type Guide = z.infer<typeof guideSchema>;
export type GuideStep = Guide["steps"][number];

export const loadGuide = (file = path.join(process.cwd(), "content", "bat-dau.json")): Guide => guideSchema.parse(JSON.parse(fs.readFileSync(file, "utf8")));

export const guide = loadGuide();
export const STEP_COUNT = guide.steps.length;
export const stepAnchor = (n: number) => `/bat-dau#buoc-${n}`;

export function resolveRef(r: string): Entry | undefined {
  const [g, s] = r.split("/");
  return isGroup(g) ? entry(g, s) : undefined;
}

export function stepOfEntry(e: { group: string; slug: string }) {
  const key = `${e.group}/${e.slug}`;
  const i = guide.steps.findIndex((s) => s.must === key || s.more.includes(key));
  return i < 0 ? undefined : { number: i + 1, step: guide.steps[i], next: guide.steps[i + 1] };
}
