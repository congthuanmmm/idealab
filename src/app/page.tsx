import { HomeExplorer } from "@/components/HomeExplorer";
import type { Metadata } from "next";
import { Header } from "@/components/Header";
import { ideaStats, listIdeas, listProducts } from "@/lib/content";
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
      <main className="mx-auto max-w-[90rem] px-4">
        <section className="pt-8 text-center sm:pt-12">
          <h1 className="text-gradient mx-auto max-w-3xl text-3xl font-extrabold leading-[1.1] tracking-[-0.03em] text-foreground sm:text-5xl">
            Tìm ngách app &amp; SaaS từ sản phẩm đang hoạt động
          </h1>
          <p className="mx-auto mt-3 max-w-[60ch] text-base leading-relaxed text-muted">
            Đối chiếu {ideas.length} ngách và{" "}
            <strong className="font-semibold tabular-nums text-foreground">{products.length} sản phẩm thật</strong>{" "}
            với nguồn lượt truy cập và doanh thu công bố khi có.
          </p>
        </section>
        <HomeExplorer ideas={cards} products={products} />
      </main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </div>
  );
}
