import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";
import { POST as logout } from "@/app/auth/logout/route";
import { loginHref } from "@/lib/auth-links";
import { safeReturnPath } from "@/lib/auth-redirect";

const origin = "https://www.ngach.app";

describe("authentication redirects", () => {
  it("preserves an internal path with query and fragment", () => {
    const path = "/cam-nang/huong-dan/xac-thuc-y-tuong-7-ngay?q=app#bo-chon-ngach";
    const url = new URL(loginHref(path), origin);
    expect(safeReturnPath(url.searchParams.get("next"), origin)).toBe(path);
  });

  it.each(["https://elsewhere.test/", "//elsewhere.test/", "/\\elsewhere.test/", "/.//elsewhere.test/"])(
    "rejects an external return path %s",
    (path) => expect(safeReturnPath(path, origin)).toBe("/"),
  );

  it("rejects cross-origin sign-out requests", async () => {
    const request = new NextRequest(`${origin}/auth/logout`, {
      method: "POST",
      headers: { Origin: "https://elsewhere.test" },
    });
    const response = await logout(request);
    expect(response.status).toBe(403);
  });
});
