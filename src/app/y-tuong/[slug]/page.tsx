import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CopyMvp } from "@/components/CopyMvp";
import { Header } from "@/components/Header";
import { NicheIcon } from "@/components/NicheIcon";
import { ProductTable } from "@/components/ProductTable";
import { getIdea, listIdeas } from "@/lib/content";
import { COMPETITION_VI, MONETIZATION_VI, PLATFORM_VI, monthlyVisits, usd, viDate } from "@/lib/format";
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
          <p key={i} className="mt-2.5 text-[15px] leading-[1.72] text-muted">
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
  const products = [...idea.products].sort((a, b) => {
    const score = (p: typeof a) => (productRevenue(p).length ? 4 : 0) + (p.traffic?.unit === "visits" ? 2 : 0) + (p.storeUrls.appStore || p.storeUrls.googlePlay ? 1 : 0);
    const diff = score(b) - score(a);
    if (diff !== 0) return diff;
    const vDiff = (monthlyVisits(b) ?? -1) - (monthlyVisits(a) ?? -1);
    if (vDiff !== 0) return vDiff;
    return a.name.localeCompare(b.name, "vi");
  });
  const researchedProducts = products.filter((product) => product.research);
  const relatedGuides = entriesForIdea(idea.slug);
  const relatedNiches = listIdeas().filter((item) => item.slug !== idea.slug && item.platform === idea.platform).slice(0, 3);
  const trafficCount = products.filter((product) => product.traffic?.unit === "visits").length;
  const revenueCount = products.filter((product) => productRevenue(product).length > 0 || product.revenueDetails?.length).length;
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

  const navItems: [string, string][] = [
    ["san-pham", "Sản phẩm"],
    ["co-hoi", "Phân tích"],
    ...(researchedProducts.length ? [["mvp", "MVP tham khảo"] as [string, string]] : []),
    ["tu-khoa", "Từ khóa"],
  ];

  return (
    <>
      <Header />
      <main className="oa-frame">
        <section className="px-4 py-7 sm:px-8 lg:px-12 lg:py-10">
          <nav aria-label="Breadcrumb" className="font-mono text-xs text-muted">
            <Link href="/" className="transition-colors hover:text-foreground">
              Ngach.app
            </Link>{" "}
            <span aria-hidden="true">/</span>{" "}
            <Link href="/?tab=niches#y-tuong" className="transition-colors hover:text-foreground">
              Ngách
            </Link>{" "}
            <span aria-hidden="true">/</span> <span className="text-foreground">{idea.title}</span>
          </nav>

          <div className="mt-5 grid gap-7 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start lg:gap-10">
            <div className="min-w-0">
              <div className="flex items-start gap-3.5">
                <NicheIcon slug={idea.slug} size="lg" />
                <div className="min-w-0">
                  <h1 className="text-2xl font-bold leading-[1.15] tracking-[-0.03em] text-foreground sm:text-[2.15rem]">
                    {idea.title}
                  </h1>
                  <p className="mt-2 max-w-[54ch] text-[15px] leading-relaxed text-muted">{idea.tagline}</p>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-1.5">
                <span className="rounded-[5px] border border-border bg-surface-subtle px-2 py-0.5 font-mono text-[11px] font-medium text-foreground">
                  {PLATFORM_VI[idea.platform]}
                </span>
                {idea.monetization.map((m) => (
                  <span key={m} className="rounded-[5px] border border-border bg-card px-2 py-0.5 font-mono text-[11px] text-muted">
                    {MONETIZATION_VI[m]}
                  </span>
                ))}
                <span className="font-mono text-[11.5px] text-muted">· Cập nhật {viDate(idea.updatedAt)}</span>
              </div>

              <nav aria-label="Mục lục ngách" className="mt-6 flex flex-wrap gap-1.5">
                {navItems.map(([id, name]) => (
                  <a
                    key={id}
                    href={`#${id}`}
                    className="inline-flex h-8 items-center rounded-lg border border-border bg-card px-3 text-[13px] font-medium text-muted transition-colors hover:border-border-strong hover:bg-hover hover:text-foreground"
                  >
                    {name}
                  </a>
                ))}
              </nav>
            </div>

            <aside aria-label="Tóm tắt ngách" className="rounded-[14px] border border-border bg-card p-5">
              <div className="oa-label">Tóm tắt ngách</div>
              <dl className="mt-3 divide-y divide-border text-[13px]">
                <div className="flex items-center justify-between gap-3 py-2.5">
                  <dt className="text-muted">Thời gian MVP</dt>
                  <dd className="font-mono font-medium tabular-nums text-foreground">
                    {idea.devTimeWeeks.min}–{idea.devTimeWeeks.max} tuần
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3 py-2.5">
                  <dt className="text-muted">Cạnh tranh</dt>
                  <dd className="font-medium text-foreground">{COMPETITION_VI[idea.competition]}</dd>
                </div>
                <div className="flex items-center justify-between gap-3 py-2.5">
                  <dt className="text-muted">Thị trường</dt>
                  <dd className="text-right font-medium text-foreground">{idea.markets.join(", ")}</dd>
                </div>
                <div className="flex items-center justify-between gap-3 py-2.5">
                  <dt className="shrink-0 whitespace-nowrap text-muted">Dữ liệu</dt>
                  <dd className="whitespace-nowrap text-right font-mono text-xs tabular-nums text-foreground">
                    <span className={revenueCount > 0 ? "font-semibold text-good" : "text-muted"}>{revenueCount}/{products.length} doanh thu</span>
                    {" · "}
                    <span>{trafficCount}/{products.length} truy cập</span>
                  </dd>
                </div>
              </dl>
              <Link
                href={report ? `/y-tuong/${idea.slug}/bao-cao` : stepAnchor(2)}
                className="mt-4 inline-flex h-10 w-full items-center justify-center rounded-[10px] bg-primary px-4 text-[13.5px] font-semibold text-primary-foreground transition-colors hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                {report ? "Đọc báo cáo thị trường VN →" : "Xem cách tự nghiên cứu ngách →"}
              </Link>
            </aside>
          </div>
        </section>

        <section id="san-pham" className="oa-band scroll-mt-20 px-4 py-7 sm:px-8 lg:px-12 lg:py-10">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <p className="oa-label">Sản phẩm tham khảo</p>
              <h2 className="mt-1 text-lg font-bold tracking-[-0.02em] text-foreground">
                {products.length} sản phẩm trong ngách
              </h2>
            </div>
            <p className="font-mono text-xs text-muted">Cập nhật {viDate(idea.updatedAt)}</p>
          </div>
          <div className="mt-4">
            <ProductTable products={products} from={from} nicheSlug={idea.slug} />
          </div>
          <p className="mt-3 text-xs text-muted">
            Mỗi số liệu doanh thu và lượt truy cập đều đính kèm nguồn công bố riêng (nhấn vào từng sản phẩm để xem chi tiết).
          </p>
        </section>

        <div className="oa-band px-4 py-8 sm:px-8 lg:px-12 lg:py-12">
          <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start">
            <div className="min-w-0 max-w-[44rem] space-y-12">
              <section id="co-hoi" className="scroll-mt-20">
                <p className="oa-label">Góc nhìn sản phẩm</p>
                <h2 className="mt-1 text-lg font-bold tracking-[-0.02em] text-foreground">Phân tích ngách</h2>
                <div className="mt-5 space-y-7 divide-y divide-border">
                  {(
                    [
                      ["01", "Ý tưởng cốt lõi", idea.sections.idea],
                      ["02", "Khách hàng sử dụng", idea.sections.audience],
                      ["03", "Động lực quay lại", idea.sections.retention],
                    ] as const
                  ).map(([num, h, t]) => (
                    <div key={h} className="pt-6 first:pt-0">
                      <div className="flex items-baseline gap-2.5">
                        <span className="font-mono text-xs font-medium text-accent">{num}</span>
                        <h3 className="text-base font-bold text-foreground">{h}</h3>
                      </div>
                      <Paragraphs text={t} />
                    </div>
                  ))}
                </div>
              </section>

              {researchedProducts.length > 0 && (
                <section id="mvp" className="scroll-mt-20 border-t border-border pt-10">
                  <p className="oa-label">Đề xuất triển khai</p>
                  <h2 className="mt-1 text-lg font-bold tracking-[-0.02em] text-foreground">MVP tham khảo</h2>
                  <div className="mt-5 space-y-4">
                    {researchedProducts.map(
                      ({ slug, name, research, revenueAllTime }) =>
                        research && (
                          <article key={slug} className="rounded-[14px] border border-border bg-card p-5">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <h3 className="text-[15px] font-bold text-foreground">{name}</h3>
                              {revenueAllTime && (
                                <span className="inline-flex items-center rounded-[6px] border border-good-border bg-good-bg px-2 py-0.5 font-mono text-xs font-semibold tabular-nums text-good">
                                  Lũy kế {usd(revenueAllTime.amountUsd)}
                                </span>
                              )}
                            </div>
                            <p className="mt-2.5 text-[14.5px] leading-[1.7] text-muted">{research.mvp}</p>
                            <div className="mt-3">
                              <CopyMvp markdown={`# MVP · ${name}\n\n${research.mvp}`} />
                            </div>
                            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-border pt-3 text-xs text-muted">
                              <a className="underline underline-offset-4 transition-colors hover:text-foreground" href={research.launchUrl}>
                                Ra mắt {research.launch}
                              </a>
                              {research.programUrl && (
                                <a className="underline underline-offset-4 transition-colors hover:text-foreground" href={research.programUrl}>
                                  Chương trình hoa hồng
                                </a>
                              )}
                              {revenueAllTime && (
                                <a className="text-accent underline underline-offset-4 hover:text-accent-hover" href={revenueAllTime.sourceUrl}>
                                  {revenueAllTime.sourceLabel} · {viDate(revenueAllTime.publishedAt)}
                                </a>
                              )}
                            </div>
                          </article>
                        ),
                    )}
                  </div>
                </section>
              )}

              <section id="tu-khoa" className="scroll-mt-20 border-t border-border pt-10">
                <p className="oa-label">Nghiên cứu tìm kiếm</p>
                <h2 className="mt-1 text-lg font-bold tracking-[-0.02em] text-foreground">Từ khóa ASO &amp; SEO</h2>
                <div className="mt-5 grid gap-6 sm:grid-cols-2">
                  {(
                    [
                      ["App Store / Google Play", idea.keywords.store],
                      ["Tìm kiếm Google", idea.keywords.google],
                    ] as const
                  ).map(([h, ks]) => (
                    <div key={h} className="rounded-[14px] border border-border bg-card p-4">
                      <h3 className="oa-label">{h}</h3>
                      <ul className="mt-3 flex flex-wrap gap-1.5">
                        {ks.map((k) => (
                          <li key={k} className="rounded-[6px] border border-border bg-surface-subtle px-2.5 py-1 font-mono text-xs text-foreground">
                            {k}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </section>
            </div>

            <aside className="space-y-4 lg:sticky lg:top-20">
              <div id="bao-cao" className="scroll-mt-20 rounded-[14px] border border-border bg-card p-5">
                <p className="oa-label">Thị trường Việt Nam</p>
                <h2 className="mt-1.5 text-[15px] font-bold text-foreground">Báo cáo thị trường Việt Nam</h2>
                <p className="mt-1.5 text-[13.5px] leading-relaxed text-muted">
                  {report ? "Phân tích nhu cầu, khoảng trống, độ khó triển khai và đề xuất thử MVP tại Việt Nam." : "Ngách này chưa có báo cáo thị trường Việt Nam."}
                </p>
                <Link
                  href={report ? `/y-tuong/${idea.slug}/bao-cao` : stepAnchor(2)}
                  className="mt-3 inline-flex items-center text-[13.5px] font-semibold text-accent hover:underline"
                >
                  {report ? "Đọc báo cáo chi tiết →" : "Xem cách tự nghiên cứu ngách →"}
                </Link>
              </div>

              {relatedGuides.length > 0 && (
                <div className="rounded-[14px] border border-border bg-card p-5">
                  <p className="oa-label">Cẩm nang Vibe Code</p>
                  <ul className="mt-3 divide-y divide-border text-[13.5px]">
                    {relatedGuides.map((e) => (
                      <li key={entryHref(e)}>
                        <Link
                          href={entryHref(e)}
                          className="flex items-center justify-between gap-3 py-2.5 font-medium text-foreground transition-colors hover:text-accent"
                        >
                          <span className="leading-snug">{e.title}</span>
                          <span aria-hidden="true" className="shrink-0 font-mono text-xs text-muted">→</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {relatedNiches.length > 0 && (
                <div className="rounded-[14px] border border-border bg-card p-5">
                  <p className="oa-label">Ngách cùng nền tảng</p>
                  <ul className="mt-3 divide-y divide-border text-[13.5px]">
                    {relatedNiches.map((item) => (
                      <li key={item.slug}>
                        <Link
                          className="flex items-center justify-between gap-3 py-2.5 font-medium text-foreground transition-colors hover:text-accent"
                          href={`/y-tuong/${item.slug}`}
                        >
                          <span>{item.title}</span>
                          <span aria-hidden="true" className="shrink-0 font-mono text-xs text-muted">→</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </aside>
          </div>
        </div>
      </main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </>
  );
}
