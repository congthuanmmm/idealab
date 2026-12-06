import { beforeEach, describe, expect, it, vi } from "vitest";
import { getVerifiedUser } from "@/lib/clerk-auth";
import { listIdeas } from "@/lib/content";
import { getMarketReport } from "@/lib/market-reports";
import { GET } from "./route";

vi.mock("@/lib/clerk-auth", () => ({ getVerifiedUser: vi.fn() }));

const verifiedUser = vi.mocked(getVerifiedUser);
const request = new Request("http://localhost/api/product-briefs/trackai");
const params = (slug: string) => ({ params: Promise.resolve({ slug }) });

beforeEach(() => verifiedUser.mockReset());

describe("product brief access", () => {
  it("does not send the brief without a verified session", async () => {
    verifiedUser.mockResolvedValue(null);
    const response = await GET(request, params("trackai"));
    expect(response.status).toBe(401);
    expect(response.headers.get("Cache-Control")).toBe("private, no-store");
    expect(await response.json()).toEqual({ error: "unauthorized" });
  });

  it("returns brief evidence after session verification without caching", async () => {
    verifiedUser.mockResolvedValue({ id: "user" } as NonNullable<Awaited<ReturnType<typeof getVerifiedUser>>>);
    const response = await GET(request, params("trackai"));
    expect(response.status).toBe(200);
    expect(response.headers.get("Cache-Control")).toBe("private, no-store");
    expect(await response.json()).toMatchObject({
      brief: {
        checkedAt: expect.stringMatching(/^\d{4}-\d{2}-\d{2}$/),
        features: expect.arrayContaining([expect.objectContaining({
          text: expect.any(String),
          sourceUrl: "https://trackai.app/",
        })]),
      },
    });
  });

  it("serves the same reviewed market report for products in one niche", async () => {
    verifiedUser.mockResolvedValue({ id: "user" });
    const idea = listIdeas().find(({ slug }) => slug === "cong-cu-theo-doi-thuong-hieu-tren-ai")!;
    const results = await Promise.all(idea.products.slice(0, 2).map(({ slug }) => GET(request, params(slug))));
    const [first, second] = await Promise.all(results.map((response) => response.json()));
    expect(first.report).toMatchObject({
      competitors: expect.arrayContaining([expect.objectContaining({ price: expect.any(String) })]),
      sizing: expect.objectContaining({ tam: expect.any(String), sam: expect.any(String), som: expect.any(String) }),
    });
    expect(second.report).toEqual(first.report);
  });

  it("serves a reviewed report for a niche added after the pilot", async () => {
    verifiedUser.mockResolvedValue({ id: "user" });
    const response = await GET(request, params("trackai"));
    expect(await response.json()).toMatchObject({
      report: {
        sizing: { estimate: { scope: expect.any(String) } },
        gap: { criteria: expect.any(Array) },
        buildDifficulty: { criteria: expect.any(Array) },
      },
    });
    expect(getMarketReport("not-published")).toBeNull();
  });
});
