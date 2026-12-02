import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Header } from "@/components/Header";
import { StatCard } from "@/components/Metric";
import { ProductTable } from "@/components/ProductTable";
import { ProductIcon } from "@/components/ProductIcon";
import { ProductFeaturesButton } from "@/components/ProductFeaturesButton";
import { VisitButton } from "@/components/VisitButton";
import { getIdea, ideaStats, listIdeas, monthlyRevenue } from "@/lib/content";
import { COLOR_BG, COMPETITION_VI, MONETIZATION_VI, PLATFORM_VI, compact, usd, viDate } from "@/lib/format";
import { SITE_URL } from "@/lib/site";
import { entriesForIdea, entryHref } from "@/lib/camnang";

export function generateStaticParams() {
  return listIdeas().map((i) => ({ slug: i.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const idea = getIdea((await params).slug);
  if (!idea) return {};
  const { topRevenue } = ideaStats(idea);
  const title = `${idea.title}: 6 sản phẩm, top 1 ${usd(topRevenue)}/tháng`;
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
  const from = `/y-tuong/${idea.slug}`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "IdeaLab", item: SITE_URL },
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
          <Link href="/" className="hover:text-foreground">IdeaLab</Link> <span>/</span> <span>{idea.title}</span>
        </nav>
        <div className="mt-6 flex items-start gap-4">
          <span className={`grid size-14 shrink-0 place-items-center rounded-xl text-3xl ${COLOR_BG[idea.color]}`}>{idea.emoji}</span>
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
          <StatCard label="Revenue top 1" value={`${usd(stats.topRevenue)}/th`} hint={stats.top?.name} />
          <StatCard label="Tổng traffic/tháng" value={compact(stats.totalTraffic)} hint="6 sản phẩm cộng lại" />
          <StatCard label="Thời gian làm MVP" value={`${idea.devTimeWeeks.min}-${idea.devTimeWeeks.max} tuần`} hint="1 dev indie" />
          <StatCard label="Cạnh tranh" value={COMPETITION_VI[idea.competition]} hint={`Thị trường: ${idea.markets.join(", ")}`} />
        </div>

        <section className="mt-12">
          <h2 className="text-lg font-bold">Tổng quan: 6 sản phẩm đang kiếm tiền</h2>
          <div className="mt-4"><ProductTable products={products} from={from} /></div>
          <p className="mt-2 text-xs text-muted">
            Revenue là doanh thu 30 ngày đã xác minh và công bố công khai, bấm vào nguồn để kiểm tra. Cập nhật {viDate(idea.updatedAt)}.
          </p>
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

        <section className="mt-12">
          <h2 className="text-lg font-bold">Ghé thăm từng sản phẩm</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((p) => (
              <div key={p.slug} className="flex animate-fade-in flex-col rounded-xl border border-border bg-card p-4 transition hover:border-foreground/40">
                <div className="flex items-center gap-3">
                  <ProductIcon src={p.iconPath} name={p.name} size={40} />
                  <div>
                    <div className="font-bold">{p.name}</div>
                    <div className="text-xs text-muted">{p.kind === "app" ? "App" : "SaaS"}{p.country ? ` · ${p.country}` : ""}</div>
                  </div>
                </div>
                <p className="mt-3 flex-1 text-sm text-muted">{p.tagline}</p>
                <div className="mt-4 flex items-center justify-between gap-2">
                  <div className="flex gap-2 text-[11px] text-muted">
                    {p.storeUrls.appStore && <a href={p.storeUrls.appStore} target="_blank" rel="nofollow noopener" className="underline">App Store</a>}
                    {p.storeUrls.googlePlay && <a href={p.storeUrls.googlePlay} target="_blank" rel="nofollow noopener" className="underline">Google Play</a>}
                  </div>
                  <VisitButton product={p} from={from} />
                </div>
                  <div className="mt-2 self-end">
                    <ProductFeaturesButton slug={p.slug} name={p.name} from={from} placement="card" />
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
