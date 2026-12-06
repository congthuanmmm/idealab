import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Header } from "@/components/Header";
import { StatCard } from "@/components/Metric";
import { ProductTable } from "@/components/ProductTable";
import { getIdea, ideaStats, listIdeas, monthlyRevenue } from "@/lib/content";
import { COMPETITION_VI, MONETIZATION_VI, PLATFORM_VI, compact, usd, viDate } from "@/lib/format";
import { SITE_URL } from "@/lib/site";
import { stepAnchor } from "@/lib/bat-dau";
import { entriesForIdea, entryHref } from "@/lib/camnang";

export function generateStaticParams() {
  return listIdeas().map((i) => ({ slug: i.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const idea = getIdea((await params).slug);
  if (!idea) return {};
  const { topRevenue } = ideaStats(idea);
  const title = `${idea.title}: ${idea.products.length} sản phẩm${topRevenue ? `, top 1 ${usd(topRevenue)}/tháng` : ""}`;
  return {
    title,
    description: idea.tagline,
    alternates: { canonical: `/y-tuong/${idea.slug}` },
    openGraph: { title, description: idea.tagline, url: `/y-tuong/${idea.slug}`, images: [`/y-tuong/${idea.slug}/opengraph-image`] },
  };
}

function Paragraphs({ text }: { text: string }) {
  return <>{text.split(/\n+/).filter(Boolean).map((t, i) => <p key={i} className="mt-2 text-sm leading-relaxed">{t}</p>)}</>;
}

export default async function IdeaPage({ params }: { params: Promise<{ slug: string }> }) {
  const idea = getIdea((await params).slug);
  if (!idea) notFound();
  const stats = ideaStats(idea);
  const products = [...idea.products].sort((a, b) => monthlyRevenue(b) - monthlyRevenue(a));
  const researchedProducts = products.filter((product) => product.research);
  const { visitCoverage } = stats;
  const from = `/y-tuong/${idea.slug}`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Ngach.app", item: SITE_URL },
          { "@type": "ListItem", position: 2, name: idea.title, item: `${SITE_URL}${from}` },
        ],
      },
      {
        "@type": "ItemList",
        name: idea.title,
        itemListElement: products.map((p, i) => ({
          "@type": "ListItem", position: i + 1,
          item: { "@type": p.kind === "app" ? "MobileApplication" : "WebApplication", name: p.name, url: p.homepageUrl, applicationCategory: idea.title },
        })),
      },
    ],
  };
  return (
    <>
      <Header />
      <main className="mx-auto max-w-5xl px-4">
        <nav className="text-xs text-muted">
          <Link href="/" className="hover:text-foreground">Ngach.app</Link> <span>/</span> <span>{idea.title}</span>
        </nav>
        <div className="mt-6 flex items-start gap-4">
          <span aria-hidden="true" className="grid size-14 shrink-0 place-items-center rounded-xl bg-hover text-2xl font-bold text-foreground">{idea.title.charAt(0).toLocaleUpperCase("vi")}</span>
          <div>
            <h1 className="text-2xl font-bold sm:text-3xl">{idea.title}</h1>
            <p className="mt-1 text-sm text-muted">{idea.tagline}</p>
            <div className="mt-3 flex flex-wrap gap-2 text-xs">
              {idea.monetization.map((m) => <span key={m} className="rounded border border-border bg-card px-2 py-0.5">{MONETIZATION_VI[m]}</span>)}
              <span className="rounded border border-border bg-card px-2 py-0.5">{PLATFORM_VI[idea.platform]}</span>
            </div>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-4">
          <StatCard label="Doanh thu cao nhất" value={stats.topRevenue ? `${usd(stats.topRevenue)}/tháng` : "Chưa công bố"} hint={stats.topRevenue ? stats.top?.name : undefined} />
          <StatCard label="Tổng lượt truy cập/tháng" value={visitCoverage ? compact(stats.totalTraffic) : "Chưa có"} hint={`${visitCoverage}/${products.length} sản phẩm có số liệu truy cập`} />
          <StatCard label="Thời gian làm MVP" value={`${idea.devTimeWeeks.min}-${idea.devTimeWeeks.max} tuần`} hint="1 dev indie" />
          <StatCard label="Cạnh tranh" value={COMPETITION_VI[idea.competition]} hint={`Thị trường: ${idea.markets.join(", ")}`} />
        </div>

        <section className="mt-12">
          <h2 className="text-lg font-bold">Tổng quan: {products.length} sản phẩm trong ngách</h2>
          <div className="mt-4"><ProductTable products={products} from={from} nicheSlug={idea.slug} /></div>
          <p className="mt-2 text-xs text-muted">
            Số liệu doanh thu và lượt truy cập có nguồn riêng. Cập nhật {viDate(idea.updatedAt)}.
          </p>
        </section>

        {researchedProducts.length > 0 && (
          <section className="mt-12">
            <h2 className="text-lg font-bold">MVP tham khảo</h2>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              {researchedProducts.map(({ slug, name, research, revenueAllTime }) => research && (
                <article key={slug} className="rounded-xl border border-border bg-card p-5">
                  <h3 className="font-bold">{name}</h3>
                  <p className="mt-2 text-sm">{research.mvp}</p>
                  {revenueAllTime && (
                    <p className="mt-2 text-sm">
                      Doanh thu lũy kế {usd(revenueAllTime.amountUsd)} ·{" "}
                      <a className="underline" href={revenueAllTime.sourceUrl}>{revenueAllTime.sourceLabel}</a>
                      {" · "}{viDate(revenueAllTime.publishedAt)}
                    </p>
                  )}
                  <div className="mt-3 flex flex-wrap gap-3 text-xs text-muted">
                    <a className="underline" href={research.launchUrl}>Ra mắt {research.launch}</a>
                    <a className="underline" href={research.programUrl}>Chương trình hoa hồng</a>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        <section className="mt-12 rounded-xl border border-border bg-card p-5">
          <p className="text-xs uppercase tracking-widest text-muted">Quy trình Bắt đầu</p>
          <p className="mt-1 font-bold">Đang xem ngách này? Bước tiếp theo là mở báo cáo thị trường, rồi chọn một sản phẩm để học.</p>
          <Link href={stepAnchor(2)} className="mt-2 inline-block text-sm font-semibold underline underline-offset-4 hover:text-muted">Xem hướng dẫn bước 2 →</Link>
        </section>

        {entriesForIdea(idea.slug).length ? (
          <section className="mt-12">
            <h2 className="text-lg font-bold">Đọc trong Cẩm nang Vibe Code</h2>
            <ul className="mt-3 space-y-1 text-sm">{entriesForIdea(idea.slug).map((e) => <li key={entryHref(e)}><Link href={entryHref(e)} className="text-muted hover:text-foreground hover:underline">{e.title} →</Link></li>)}</ul>
          </section>
        ) : null}

        <section className="mt-12 grid gap-4 md:grid-cols-3">
          {([["Ý tưởng", idea.sections.idea], ["Ai dùng", idea.sections.audience], ["Vì sao quay lại", idea.sections.retention]] as const).map(([h, t]) => (
            <div key={h} className="rounded-xl border border-border bg-card p-5">
              <h3 className="font-bold">{h}</h3>
              <Paragraphs text={t} />
            </div>
          ))}
        </section>

        <section className="mt-12">
          <h2 className="text-lg font-bold">ASO / SEO</h2>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {([["Từ khóa App Store / Google Play", idea.keywords.store], ["Từ khóa Google", idea.keywords.google]] as const).map(([h, ks]) => (
              <div key={h} className="rounded-xl border border-border bg-card p-5">
                <h3 className="text-sm font-bold">{h}</h3>
                <div className="mt-3 flex flex-wrap gap-2">
                  {ks.map((k) => <span key={k} className="rounded-md border border-border bg-background px-2 py-1 text-xs">{k}</span>)}
                </div>
              </div>
            ))}
          </div>
        </section>

      </main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </>
  );
}
