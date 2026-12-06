import { describe, expect, it } from "vitest";
import { guide, resolveRef, stepOfEntry } from "./bat-dau";

const refs = guide.steps.flatMap((s) => [s.must, ...s.more]);

describe("trang bắt đầu", () => {
  it("every referenced article exists and is published", () => {
    for (const r of refs) expect(resolveRef(r), r).toBeDefined();
  });
  it("step ids are unique", () => {
    const ids = guide.steps.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
  it("an article appears in at most one step", () => {
    expect(new Set(refs).size).toBe(refs.length);
  });
  it("maps an article back to its step", () => {
    const [group, slug] = guide.steps[0].must.split("/");
    expect(stepOfEntry({ group, slug })?.number).toBe(1);
    expect(stepOfEntry({ group: "thuat-ngu", slug: "khong-ton-tai" })).toBeUndefined();
  });
});
