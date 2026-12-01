import { describe, expect, it } from "vitest";
import { GROUP_KEYS, entryHref, isGroup, loadGroup } from "./camnang";
import { getIdea } from "./content";

const all = GROUP_KEYS.flatMap((g) => loadGroup(g));
const published = new Set(all.filter((e) => e.status === "published").map((e) => `${e.group}/${e.slug}`));

describe("cẩm nang content", () => {
  it("every file parses against the schema", () => {
    expect(() => GROUP_KEYS.forEach((g) => loadGroup(g))).not.toThrow();
  });
  it("slugs are unique across groups and url-safe", () => {
    const slugs = all.map((e) => e.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const s of slugs) expect(s).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  });
  it("related points at published entries", () => {
    for (const e of all) for (const r of e.related) expect(published.has(r), `${entryHref(e)} -> ${r}`).toBe(true);
  });
  it("ideas point at real IdeaLab niches", () => {
    for (const e of all) for (const s of e.ideas) expect(getIdea(s), `${entryHref(e)} -> ${s}`).toBeDefined();
  });
  it("images live under /cam-nang/", () => {
    for (const e of all) for (const i of [e.cover, ...e.sections.map((s) => s.image)]) if (i) expect(i.src.startsWith("/cam-nang/")).toBe(true);
  });
  it("isGroup rejects unknown groups", () => {
    expect(isGroup("thuat-ngu")).toBe(true);
    expect(isGroup("blog")).toBe(false);
  });
});
