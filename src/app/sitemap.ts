import type { MetadataRoute } from "next";
import { listIdeas } from "@/lib/content";
import { SITE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: SITE_URL, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE_URL}/phuong-phap`, changeFrequency: "monthly", priority: 0.5 },
    ...listIdeas().map((i) => ({ url: `${SITE_URL}/y-tuong/${i.slug}`, lastModified: i.updatedAt, changeFrequency: "monthly" as const, priority: 0.8 })),
  ];
}
