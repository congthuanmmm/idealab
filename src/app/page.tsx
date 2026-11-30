import { HomeExplorer } from "@/components/HomeExplorer";
import { Header } from "@/components/Header";
import { ideaStats, listIdeas, listProducts } from "@/lib/content";
import { usd } from "@/lib/format";
import { SITE_URL } from "@/lib/site";

export default function Home() {
  const ideas = listIdeas();
  const products = listProducts();
  const cards = ideas.map((i) => ({
    slug: i.slug, title: i.title, tagline: i.tagline, emoji: i.emoji, color: i.color, platform: i.platform, keywords: i.keywords,
    topRevenue: ideaStats(i).topRevenue, count: i.products.length,
  }));
  const total = products.reduce((s, p) => s + (p.revenue?.amountUsd ?? 0), 0);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "IdeaLab",
    url: SITE_URL,
    inLanguage: "vi",
  };
  return (
    <div className="relative">
      <div aria-hidden className="pointer-events-none fixed inset-y-0 left-0 hidden w-[calc((100vw-64rem)/2)] bg-gradient-to-b from-sky-100 via-pink-100 to-amber-100 opacity-70 2xl:block" />
      <div aria-hidden className="pointer-events-none fixed inset-y-0 right-0 hidden w-[calc((100vw-64rem)/2)] bg-gradient-to-b from-emerald-100 via-violet-100 to-orange-100 opacity-70 2xl:block" />
      <Header />
      <main className="mx-auto max-w-5xl px-4">
        <section className="pt-10 text-center">
          <p className="text-xs uppercase tracking-widest text-muted">Miễn phí · cập nhật hằng tháng</p>
          <h1 className="mx-auto mt-3 max-w-2xl text-3xl font-bold leading-tight sm:text-4xl">
            Ý tưởng app &amp; SaaS đã có người trả tiền thật
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-sm text-muted">
            {ideas.length} ngách, {products.length} sản phẩm thật, tổng {usd(total)} doanh thu/tháng đã công bố có nguồn.
            Xem traffic, revenue và chọn ý tưởng đáng làm thay vì xây thứ không ai cần.
          </p>
        </section>
        <HomeExplorer ideas={cards} products={products} />
      </main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </div>
  );
}
