import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CopyMvp } from "@/components/CopyMvp";
import { Header } from "@/components/Header";
import { StatCard } from "@/components/Metric";
import { NicheIcon } from "@/components/NicheIcon";
import { ProductTable } from "@/components/ProductTable";
import { getIdea, listIdeas } from "@/lib/content";
import { COMPETITION_VI, MONETIZATION_VI, PLATFORM_VI, usd, viDate } from "@/lib/format";
import { productRevenue } from "@/lib/product-metrics";
import { getMarketReport } from "@/lib/market-reports";
import { SITE_URL } from "@/lib/site";
import { stepAnchor } from "@/lib/bat-dau";
import { entriesForIdea, entryHref } from "@/lib/camnang";

export function generateStaticParams() {
  return listIdeas().map((i) => ({ slug: i.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const idea = getIdea((await params).slug);
  if (!idea) return {};
  const title = `${idea.title}: ${idea.products.length} sản phẩm`;
  return {
    title,
    description: idea.tagline,
    alternates: { canonical: `/y-tuong/${idea.slug}` },
    openGraph: { title, description: idea.tagline, url: `/y-tuong/${idea.slug}`, images: [`/y-tuong/${idea.slug}/opengraph-image`] },
  };
}

function Paragraphs({ text }: { text: string }) {
  return (
    <>
      {text
        .split(/\n+/)
        .filter(Boolean)
        .map((t, i) => (
          <p key={i} className="mt-2.5 text-base leading-[1.7] text-muted">
            {t}
          </p>
        ))}
    </>
  );
}

export default async function IdeaPage({ params }: { params: Promise<{ slug: string }> }) {
  const idea = getIdea((await params).slug);
  if (!idea) notFound();
  const report = getMarketReport(idea.slug);
  const products = [...idea.products].sort((a, b) => a.name.localeCompare(b.name, "vi"));
  const researchedProducts = products.filter((product) => product.research);
  const relatedGuides = entriesForIdea(idea.slug);
  const relatedNiches = listIdeas().filter((item) => item.slug !== idea.slug && item.platform === idea.platform).slice(0, 3);
  const trafficCount = products.filter((product) => product.traffic?.unit === "visits").length;
  const revenueCount = products.filter((product) => productRevenue(product).length > 0).length;
  const from = `/y-tuong/${idea.slug}`;
  const metaSummary = [
    PLATFORM_VI[idea.platform],
    ...idea.monetization.map((m) => MONETIZATION_VI[m]),
    `Cập nhật ${viDate(idea.updatedAt)}`,
  ].join(" · ");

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
          "@type": "ListItem",
          position: i + 1,
          item: {
            "@type": p.kind === "app" ? "MobileApplication" : "WebApplication",
            name: p.name,
            url: p.homepageUrl,
            applicationCategory: idea.title,
          },
        })),
      },
    ],
  };

  return (
    <>
      <Header />
      <main className="mx-auto max-w-[90rem] px-4 pt-6 pb-8">
        <nav aria-label="Breadcrumb" className="text-sm text-muted">
          <Link href="/" className="transition-colors duration-200 hover:text-foreground">
            Ngach.app
          </Link>{" "}
          <span aria-hidden="true">/</span> <span className="text-foreground">{idea.title}</span>
        </nav>

        <header className="mt-6 flex flex-wrap items-center gap-4">
          <NicheIcon slug={idea.slug} size="lg" />
          <div>
            <h1 className="text-3xl font-extrabold leading-[1.12] tracking-[-0.03em] text-foreground sm:text-4xl">
              {idea.title}
            </h1>
            <p className="mx-auto mt-2 max-w-2xl text-base leading-relaxed text-muted">{idea.tagline}</p>
            <p className="mt-2.5 text-sm font-medium text-muted">{metaSummary}</p>
          </div>
          {report && (
            <Link
              href={`/y-tuong/${idea.slug}/bao-cao`}
              className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-lg bg-accent px-5 text-sm font-semibold text-accent-foreground transition-[background-color,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-accent-hover active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              Đọc báo cáo thị trường →
            </Link>
          )}
        </header>

        <section
          aria-label="Chỉ số nhanh"
          className="mt-8 grid grid-cols-1 divide-y divide-border border-y border-border sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x"
        >
          <StatCard
            label="Có dữ liệu doanh thu"
            value={`${revenueCount}/${products.length} sản phẩm`}
          />
          <StatCard
            label="Số liệu lượt truy cập"
            value={`${trafficCount}/${products.length} sản phẩm`}
            hint={trafficCount ? "Có số lượt truy cập web" : "Chưa có số liệu"}
          />
          <StatCard
            label="Thời gian làm MVP"
            value={`${idea.devTimeWeeks.min}-${idea.devTimeWeeks.max} tuần`}
            hint="1 dev indie"
          />
          <StatCard
            label="Cạnh tranh"
            value={COMPETITION_VI[idea.competition]}
            hint={`Thị trường: ${idea.markets.join(", ")}`}
          />
        </section>

        <nav aria-label="Mục lục ngách" className="sticky top-16 z-20 mt-5 flex gap-3 overflow-auto border-b border-border bg-background">
          {([["san-pham", "Sản phẩm"], ["co-hoi", "Phân tích"], ...(researchedProducts.length ? [["mvp", "MVP tham khảo"]] : []), ["bao-cao", "Báo cáo"], ["tu-khoa", "Từ khóa"]]).map(([id, name]) => <a key={id} href={`#${id}`} className="inline-flex min-h-11 shrink-0 items-center rounded px-2 text-sm font-semibold text-muted hover:bg-hover hover:text-foreground">{name}</a>)}
        </nav>
        <section id="san-pham" className="mt-8 scroll-mt-36">
          <h2 className="text-xl font-bold tracking-[-0.02em] text-foreground">
            {products.length} sản phẩm trong ngách
          </h2>
          <div className="mt-4">
            <ProductTable products={products} from={from} nicheSlug={idea.slug} />
          </div>
          <p className="mt-3 text-sm text-muted">
            Số liệu doanh thu và lượt truy cập có nguồn riêng. Cập nhật {viDate(idea.updatedAt)}.
          </p>
        </section>

        <section id="co-hoi" className="mt-10 scroll-mt-36">
          <h2 className="text-xl font-bold tracking-[-0.02em] text-foreground">Phân tích ngách</h2>
          <div className="mt-4 grid gap-8 border-t border-border pt-6 md:grid-cols-3">
            {(
              [
                ["Ý tưởng cốt lõi", idea.sections.idea],
                ["Khách hàng sử dụng", idea.sections.audience],
                ["Động lực quay lại", idea.sections.retention],
              ] as const
            ).map(([h, t]) => (
              <div key={h}>
                <h3 className="text-base font-bold text-foreground">{h}</h3>
                <Paragraphs text={t} />
              </div>
            ))}
          </div>
        </section>

        {researchedProducts.length > 0 && (
          <section id="mvp" className="mt-10 scroll-mt-36">
            <h2 className="text-xl font-bold tracking-[-0.02em] text-foreground">MVP tham khảo</h2>
            <div className="mt-4 grid gap-x-8 gap-y-6 border-t border-border pt-6 md:grid-cols-2">
              {researchedProducts.map(
                ({ slug, name, research, revenueAllTime }) =>
                  research && (
                    <article key={slug} className="border-l-2 border-border pl-4">
                      <h3 className="text-base font-bold text-foreground">{name}</h3>
                      <p className="mt-2 text-base leading-[1.65] text-muted">{research.mvp}</p>
                      <CopyMvp markdown={`# MVP · ${name}\n\n${research.mvp}`} />
                      {revenueAllTime && (
                        <p className="mt-2.5 text-sm text-foreground">
                          Doanh thu lũy kế <strong className="tabular-nums">{usd(revenueAllTime.amountUsd)}</strong> ·{" "}
                          <a
                            className="text-accent underline underline-offset-4 hover:text-accent-hover"
                            href={revenueAllTime.sourceUrl}
                          >
                            {revenueAllTime.sourceLabel}
                          </a>
                          {" · "}
                          {viDate(revenueAllTime.publishedAt)}
                        </p>
                      )}
                      <div className="mt-3 flex flex-wrap gap-4 text-sm text-muted">
                        <a className="underline underline-offset-4 hover:text-foreground" href={research.launchUrl}>
                          Ra mắt {research.launch}
                        </a>
                        <a className="underline underline-offset-4 hover:text-foreground" href={research.programUrl}>
                          Chương trình hoa hồng
                        </a>
                      </div>
                    </article>
                  ),
              )}
            </div>
          </section>
        )}

        <section id="bao-cao" className="mt-10 scroll-mt-36 border-y border-border bg-surface-subtle/60 px-5 py-6 sm:px-6">
          <h2 className="text-xl font-bold tracking-[-0.02em] text-foreground">
            Báo cáo thị trường Việt Nam
          </h2>
          <p className="mt-2 text-base leading-relaxed text-muted">
            {report ? "Đọc phân tích cơ hội, độ khó và hướng thử MVP." : "Ngách này chưa có báo cáo thị trường."}
          </p>
          <div className="mt-4">
            <Link
              href={report ? `/y-tuong/${idea.slug}/bao-cao` : stepAnchor(2)}
              className="inline-flex min-h-11 items-center text-sm font-semibold text-accent underline underline-offset-4 transition-colors duration-200 hover:text-accent-hover"
            >
              {report ? "Đọc báo cáo →" : "Xem cách tự nghiên cứu ngách →"}
            </Link>
          </div>
        </section>

        {relatedGuides.length > 0 && (
          <section className="mt-14">
            <h2 className="text-xl font-bold tracking-[-0.02em] text-foreground">Đọc thêm trong Cẩm nang Vibe Code</h2>
            <ul className="mt-3 divide-y divide-border border-y border-border">
              {relatedGuides.map((e) => (
                <li key={entryHref(e)}>
                  <Link
                    href={entryHref(e)}
                    className="flex min-h-11 items-center justify-between gap-4 py-3 text-base font-medium text-foreground transition-colors duration-200 hover:text-accent"
                  >
                    <span>{e.title}</span>
                    <span aria-hidden="true" className="text-muted">
                      →
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section id="tu-khoa" className="mt-10 scroll-mt-36">
          <h2 className="text-xl font-bold tracking-[-0.02em] text-foreground">Từ khóa ASO &amp; SEO</h2>
          <div className="mt-4 grid gap-8 border-t border-border pt-6 md:grid-cols-2">
            {(
              [
                ["Từ khóa App Store / Google Play", idea.keywords.store],
                ["Từ khóa tìm kiếm Google", idea.keywords.google],
              ] as const
            ).map(([h, ks]) => (
              <div key={h}>
                <h3 className="text-base font-bold text-foreground">{h}</h3>
                <ul className="mt-3 divide-y divide-border/70 text-base text-muted">
                  {ks.map((k) => (
                    <li key={k} className="py-2">
                      {k}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
        {relatedNiches.length > 0 && <section className="mt-10 border-t border-border pt-5">
          <h2 className="text-xl font-bold">Ngách cùng nền tảng</h2>
          <ul className="mt-3 grid gap-2 sm:grid-cols-3">
            {relatedNiches.map((item) => <li key={item.slug}><Link className="flex min-h-11 items-center rounded-lg border border-border px-3 hover:bg-hover" href={`/y-tuong/${item.slug}`}>{item.title} →</Link></li>)}
          </ul>
        </section>}
      </main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </>
  );
}
