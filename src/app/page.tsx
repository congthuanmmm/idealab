import { HomeExplorer } from "@/components/HomeExplorer";
import type { Metadata } from "next";
import Link from "next/link";
import { Header } from "@/components/Header";
import { ideaStats, listIdeas, listProducts, monthlyRevenue } from "@/lib/content";
import { usd } from "@/lib/format";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default function Home() {
  const ideas = listIdeas();
  const products = listProducts();
  const cards = ideas.map((i) => ({
    slug: i.slug, title: i.title, tagline: i.tagline, emoji: i.emoji, color: i.color, platform: i.platform, keywords: i.keywords,
    topRevenue: ideaStats(i).topRevenue, count: i.products.length,
  }));
  const total = products.reduce((sum, product) => sum + monthlyRevenue(product), 0);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "IdeaLab",
    url: SITE_URL,
    inLanguage: "vi",
  };
  return (
    <div>
      <Header />
      <main className="mx-auto max-w-5xl px-4">
        <section className="pt-9 text-center sm:pt-16">
          <h1 className="text-gradient mx-auto max-w-3xl text-3xl font-bold leading-tight tracking-tight sm:text-5xl">
            Tìm ngách app &amp; SaaS từ sản phẩm đã có doanh thu
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-sm text-muted">
            Khám phá {ideas.length} ngách, so sánh tính năng và lượt truy cập của {products.length} sản phẩm.
            Tổng doanh thu tháng được công bố là {usd(total)}, có nguồn để đối chiếu.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-2.5">
            <Link href="#y-tuong" className="inline-flex min-h-11 items-center rounded-lg bg-indigo-700 px-4 text-sm font-semibold text-white hover:bg-indigo-800 dark:bg-indigo-300 dark:text-slate-950 dark:hover:bg-indigo-200">Khám phá các ngách</Link>
            <Link href="#top-san-pham" className="inline-flex min-h-11 items-center rounded-lg border border-input bg-card px-4 text-sm font-semibold hover:bg-hover">So sánh sản phẩm</Link>
          </div>
        </section>
        <HomeExplorer ideas={cards} products={products} />
      </main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </div>
  );
}
