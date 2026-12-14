import { describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({ notFound: vi.fn(), redirect: vi.fn() }));

import { adminEmails, DEFAULT_ADMIN_EMAIL, isAdminEmail } from "./admin";
import { startOfVnDay } from "./admin-data";

vi.mock("@clerk/nextjs/server", () => ({ currentUser: vi.fn(), clerkClient: vi.fn() }));
vi.mock("./supabase/server", () => ({ adminClient: vi.fn(() => null) }));

describe("admin access", () => {
  it("defaults to the owner email and parses a list", () => {
    expect(adminEmails(undefined)).toEqual([DEFAULT_ADMIN_EMAIL]);
    expect(adminEmails("  ")).toEqual([DEFAULT_ADMIN_EMAIL]);
    expect(adminEmails("A@x.com, b@y.com ,")).toEqual(["a@x.com", "b@y.com"]);
  });
  it("accepts only verified allow-listed emails, ignoring case", () => {
    const allow = ["congthuanmmm@gmail.com"];
    expect(isAdminEmail([{ emailAddress: "CongThuanMMM@gmail.com", verified: true }], allow)).toBe(true);
    expect(isAdminEmail([{ emailAddress: "congthuanmmm@gmail.com", verified: false }], allow)).toBe(false);
    expect(isAdminEmail([{ emailAddress: "other@gmail.com", verified: true }], allow)).toBe(false);
    expect(isAdminEmail([], allow)).toBe(false);
  });
});

describe("Vietnam day boundary", () => {
  it("starts the day at 00:00 UTC+7", () => {
    const now = Date.parse("2026-12-14T20:00:00Z"); // 03:00 on 15/12 in Vietnam
    expect(new Date(startOfVnDay(now)).toISOString()).toBe("2026-12-14T17:00:00.000Z");
    expect(new Date(startOfVnDay(now, 6)).toISOString()).toBe("2026-12-08T17:00:00.000Z");
  });
});
