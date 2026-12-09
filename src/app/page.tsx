import { HomeExplorer } from "@/components/HomeExplorer";
import type { Metadata } from "next";
import { Header } from "@/components/Header";
import { ideaStats, listIdeas, listProducts, monthlyRevenue } from "@/lib/content";
import { usd } from "@/lib/format";
import { getMarketReport } from "@/lib/market-reports";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default function Home() {
  const ideas = listIdeas();
  const products = listProducts();
  const cards = ideas.map((i) => ({
    slug: i.slug,
    title: i.title,
    tagline: i.tagline,
    platform: i.platform,
    keywords: i.keywords,
    topRevenue: ideaStats(i).topRevenue,
    count: i.products.length,
    hasReport: Boolean(getMarketReport(i.slug)),
  }));
  const total = products.reduce((sum, product) => sum + monthlyRevenue(product), 0);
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
      <main className="mx-auto max-w-5xl px-4">
        <section className="pt-8 text-center sm:pt-12">
          <h1 className="text-gradient mx-auto max-w-3xl text-3xl font-extrabold leading-[1.1] tracking-[-0.03em] text-foreground sm:text-5xl">
            Tìm ngách app &amp; SaaS từ sản phẩm đã có doanh thu
          </h1>
          <p className="mx-auto mt-3 max-w-[60ch] text-base leading-relaxed text-muted">
            Đối chiếu {ideas.length} ngách và {products.length} sản phẩm thật với tổng doanh thu công bố{" "}
            <strong className="font-semibold tabular-nums text-foreground">{usd(total)}/tháng</strong> có nguồn kiểm chứng.
          </p>
        </section>
        <HomeExplorer ideas={cards} products={products} />
      </main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </div>
  );
}
