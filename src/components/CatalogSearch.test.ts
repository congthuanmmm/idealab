import { describe, expect, it } from "vitest";
import { matchesSearch, normalizeSearch } from "./CatalogSearch";

describe("catalog search", () => {
  it("matches Vietnamese text with or without diacritics, including đ", () => {
    const target = "Ứng dụng Đếm calo";
    expect(matchesSearch(normalizeSearch(" dem CALO "), target)).toBe(true);
    expect(matchesSearch(normalizeSearch("đếm"), target)).toBe(true);
  });

  it("matches terms across fields and ignores their order", () => {
    const fields = ["Postiz", "Lên lịch nội dung", "Mạng xã hội"];
    expect(matchesSearch(normalizeSearch("xa hoi Postiz"), ...fields)).toBe(true);
    expect(matchesSearch(normalizeSearch("Postiz chatbot"), ...fields)).toBe(false);
  });
});
