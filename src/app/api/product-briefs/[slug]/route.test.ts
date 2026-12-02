import { beforeEach, describe, expect, it, vi } from "vitest";
import { getVerifiedUser } from "@/lib/supabase/auth";
import { GET } from "./route";

vi.mock("@/lib/supabase/auth", () => ({ getVerifiedUser: vi.fn() }));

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
});
