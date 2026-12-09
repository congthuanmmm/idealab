import { spawnSync } from "node:child_process";
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { afterEach, describe, expect, it } from "vitest";

const catalogFile = "cong-cu-tang-truong-mang-xa-hoi.json";
const cli = resolve("scripts/refresh-idea-metrics.mjs");
const directories: string[] = [];

afterEach(() => {
  for (const directory of directories.splice(0)) rmSync(directory, { recursive: true, force: true });
});

function fixture() {
  const cwd = mkdtempSync(join(tmpdir(), "idealab-metrics-test-"));
  directories.push(cwd);
  cpSync("content/ideas", join(cwd, "content/ideas"), { recursive: true });
  const path = join(cwd, "content/ideas", catalogFile);
  const original = readFileSync(path, "utf8");
  const input = join(cwd, "feed.json");

  return {
    original,
    current: () => readFileSync(path, "utf8"),
    run(rows: unknown, ...args: string[]) {
      writeFileSync(input, JSON.stringify(rows));
      return spawnSync(process.execPath, [cli, "--input", input, ...args], {
        cwd,
        encoding: "utf8",
        timeout: 10_000,
      });
    },
  };
}

const traffic = {
  value: 100,
  unit: "visits",
  period: "month",
  source: "Fixture",
  sourceUrl: "https://example.com/source",
  fetchedAt: new Date().toISOString().slice(0, 10),
};

describe("metrics refresh CLI", () => {
  it("reports dry runs without rewriting catalog data", () => {
    const catalog = fixture();
    const result = catalog.run([{ slug: "postiz", traffic }], "--dry-run");
    expect(result.status, result.stderr).toBe(0);
    expect(result.stdout).toContain("postiz / traffic");
    expect(catalog.current()).toBe(catalog.original);
  });

  it("rejects duplicate feed rows before writing the catalog", () => {
    const catalog = fixture();
    const row = { slug: "postiz", traffic };
    const result = catalog.run([row, row]);
    expect(result.status).not.toBe(0);
    expect(result.stderr).toContain("Duplicate feed product: postiz");
    expect(catalog.current()).toBe(catalog.original);
  });

  it("preserves observations missing provenance or using stale or incompatible data", () => {
    const catalog = fixture();
    for (const observed of [
      { ...traffic, sourceUrl: undefined },
      { ...traffic, fetchedAt: "2000-01-01" },
      { ...traffic, unit: "installs" },
    ]) {
      const result = catalog.run([{ slug: "postiz", traffic: observed }]);
      expect(result.status, result.stderr).toBe(0);
      expect(result.stdout).toMatch(/postiz \/ traffic: (?:invalid|stale|incompatible)/);
      expect(catalog.current()).toBe(catalog.original);
    }
  });
});
