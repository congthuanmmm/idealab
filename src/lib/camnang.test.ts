import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { GROUP_KEYS, entryHref, isGroup, loadGroup, thumbSrc } from "./camnang";
import { getIdea } from "./content";
import catalog from "../../scripts/camnang-catalog.json";

const all = GROUP_KEYS.flatMap((g) => loadGroup(g));
const planned = new Set(Object.entries(catalog).flatMap(([g, items]) => (items as [string][]).map(([s]) => `${g}/${s}`)));

describe("cẩm nang content", () => {
  it("every file parses against the schema", () => {
    expect(() => GROUP_KEYS.forEach((g) => loadGroup(g))).not.toThrow();
  });
  it("slugs are unique across groups and url-safe", () => {
    const slugs = all.map((e) => e.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const s of slugs) expect(s).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  });
  it("related points at planned catalog entries", () => {
    for (const e of all) for (const r of e.related) expect(planned.has(r), `${entryHref(e)} -> ${r}`).toBe(true);
  });
  it("ideas point at real IdeaLab niches", () => {
    for (const e of all) for (const s of e.ideas) expect(getIdea(s), `${entryHref(e)} -> ${s}`).toBeDefined();
  });
  it("images live under /cam-nang-anh/", () => {
    for (const e of all) for (const i of [e.cover, ...e.sections.map((s) => s.image)]) if (i) expect(i.src.startsWith("/cam-nang-anh/")).toBe(true);
  });
  it("every cover has a thumbnail and every image file exists", () => {
    for (const e of all) {
      for (const i of [e.cover, ...e.sections.map((s) => s.image)]) if (i) expect(fs.existsSync(path.join("public", i.src)), i.src).toBe(true);
      if (e.cover) expect(fs.existsSync(path.join("public", thumbSrc(e.cover.src))), e.cover.src).toBe(true);
    }
  });
  it("isGroup rejects unknown groups", () => {
    expect(isGroup("thuat-ngu")).toBe(true);
    expect(isGroup("blog")).toBe(false);
    expect(isGroup("constructor")).toBe(false);
  });
});
