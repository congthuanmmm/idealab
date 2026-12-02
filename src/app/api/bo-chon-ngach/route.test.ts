import { beforeEach, describe, expect, it, vi } from "vitest";
import { getVerifiedUser } from "@/lib/supabase/auth";
import { listIdeas } from "@/lib/content";
import { POST } from "./route";

vi.mock("@/lib/supabase/auth", () => ({ getVerifiedUser: vi.fn() }));
vi.mock("@/lib/supabase/server", () => ({ adminClient: () => null }));

function request(body: object, contentType = "application/json") {
  return new Request("https://www.ngach.app/api/bo-chon-ngach", {
    method: "POST",
    headers: { "Content-Type": contentType },
    body: JSON.stringify(body),
  });
}

describe("Bộ chọn ngách", () => {
  beforeEach(() => {
    vi.mocked(getVerifiedUser).mockReset();
    vi.mocked(getVerifiedUser).mockResolvedValue({} as NonNullable<Awaited<ReturnType<typeof getVerifiedUser>>>);
  });

  it("requires a verified session before returning any results", async () => {
    vi.mocked(getVerifiedUser).mockResolvedValue(null);
    const response = await POST(request({ action: "filter" }));
    expect(response.status).toBe(401);
    expect(response.headers.get("cache-control")).toBe("private, no-store");
    expect(await response.json()).toEqual({ error: "login_required" });
  });

  it("filters published niches by platform, maximum effort and monetization together", async () => {
    const response = await POST(request({ action: "filter", platform: "app", weeks: 16, monetization: "subscription" }));
    const { results } = await response.json();
    const expected = listIdeas().filter(({ platform, devTimeWeeks, monetization }) =>
      (platform === "app" || platform === "both") &&
      devTimeWeeks.max <= 16 &&
      monetization.includes("subscription"),
    );
    expect(response.status).toBe(200);
    expect(expected.length).toBeGreaterThan(0);
    expect(results.map((result: { slug: string }) => result.slug)).toEqual(expect.arrayContaining(expected.map(({ slug }) => slug)));
    expect(results).toHaveLength(expected.length);
    expect(results[0]).not.toHaveProperty("products");
  });

  it("handles empty matches and rejects invalid filters and non-JSON requests", async () => {
    const empty = await POST(request({ action: "filter", weeks: 1 }));
    expect(await empty.json()).toEqual({ results: [] });
    expect((await POST(request({ action: "filter", weeks: -1 }))).status).toBe(400);
    expect((await POST(request({ action: "filter" }, "text/plain"))).status).toBe(415);
    expect((await POST(request({ action: "open", slug: "khong-ton-tai" }))).status).toBe(404);
  });
});
