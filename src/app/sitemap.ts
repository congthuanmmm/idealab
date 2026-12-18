import type { MetadataRoute } from "next";
import { listCollections } from "@/lib/collections";
import { listIdeas } from "@/lib/content";
import { SITE_URL } from "@/lib/site";
import { GROUP_KEYS, allEntries, entries, entryHref } from "@/lib/camnang";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: SITE_URL, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE_URL}/top`, changeFrequency: "weekly", priority: 0.9 },
    ...listCollections().map((c) => ({
      url: `${SITE_URL}/top/${c.slug}`,
      lastModified: c.updatedAt,
      changeFrequency: "weekly" as const,
      priority: 0.85,
    })),
    { url: `${SITE_URL}/bat-dau`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE_URL}/phuong-phap`, changeFrequency: "monthly", priority: 0.5 },
    ...(allEntries().length ? [{ url: `${SITE_URL}/cam-nang`, changeFrequency: "weekly" as const, priority: 0.7 }] : []),
    ...GROUP_KEYS.filter((g) => entries(g).length).map((g) => ({ url: `${SITE_URL}/cam-nang/${g}`, changeFrequency: "weekly" as const, priority: 0.6 })),
    ...allEntries().map((e) => ({ url: `${SITE_URL}${entryHref(e)}`, lastModified: e.updated, changeFrequency: "monthly" as const, priority: 0.7 })),
    ...listIdeas().map((i) => ({ url: `${SITE_URL}/y-tuong/${i.slug}`, lastModified: i.updatedAt, changeFrequency: "monthly" as const, priority: 0.8 })),
  ];
}
