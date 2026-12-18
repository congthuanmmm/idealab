import { HomeExplorer } from "@/components/HomeExplorer";
import type { Metadata } from "next";
import { Header } from "@/components/Header";
import { listIdeas, listProducts } from "@/lib/content";
import { getMarketReport } from "@/lib/market-reports";
import { allEntries, entryHref } from "@/lib/camnang";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default async function Home({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(await searchParams)) {
    for (const item of Array.isArray(value) ? value : value === undefined ? [] : [value]) query.append(key, item);
  }
  const initialSearch = query.size ? `?${query.toString()}` : "";
  const ideas = listIdeas();
  const products = listProducts();
  const cards = ideas.map((i) => ({
    slug: i.slug,
    title: i.title,
    tagline: i.tagline,
    platform: i.platform,
    keywords: i.keywords,
    count: i.products.length,
    hasReport: Boolean(getMarketReport(i.slug)),
  }));
  const guides = allEntries().filter((entry) => entry.group === "huong-dan").slice(0, 3).map((entry) => ({ title: entry.title, href: entryHref(entry) }));
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "Ngach.app",
    url: SITE_URL,
    inLanguage: "vi",
  };

  return (
    <div>
      <Header />
      <main className="oa-frame">
        <HomeExplorer ideas={cards} products={products} initialSearch={initialSearch} guides={guides} />
      </main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </div>
  );
}
