import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Header } from "@/components/Header";
import { ProductTable } from "@/components/ProductTable";
import { abs, crumbs, ldJson } from "@/components/CamNang";
import { formatIdeaMeta, getCollection, listCollections } from "@/lib/collections";
import { listIdeas } from "@/lib/content";
import { viDate } from "@/lib/format";
import { getMarketReport } from "@/lib/market-reports";

export function generateStaticParams() {
  return listCollections().map((item) => ({ slug: item.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const collection = getCollection((await params).slug);
  if (!collection) return {};
  const url = `/top/${collection.slug}`;
  return {
    title: collection.title,
    description: collection.description,
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      title: collection.title,
      description: collection.description,
      url,
    },
  };
}

export default async function TopCollectionPage({ params }: { params: Promise<{ slug: string }> }) {
  const collection = getCollection((await params).slug);
  if (!collection) notFound();

  const reportNiches = listIdeas()
    .filter((idea) => Boolean(getMarketReport(idea.slug)))
    .map((idea) => idea.slug);

  const others = listCollections().filter((item) => item.slug !== collection.slug).slice(0, 4);
  const url = `/top/${collection.slug}`;

  const itemListElements =
    collection.mode === "products"
      ? collection.products.map((product, index) => ({
          "@type": "ListItem",
          position: index + 1,
          item: {
            "@type": product.kind === "app" ? "MobileApplication" : "WebApplication",
            name: product.name,
            url: product.homepageUrl,
          },
        }))
      : collection.ideas.map((idea, index) => ({
          "@type": "ListItem",
          position: index + 1,
          item: {
            "@type": "Thing",
            name: idea.title,
            url: abs(`/y-tuong/${idea.slug}`),
          },
        }));

  const jsonLd: object[] = [
    crumbs([
      ["Ngach.app", "/"],
      ["Xếp hạng", "/top"],
      [collection.shortTitle, url],
    ]),
    {
      "@context": "https://schema.org",
      "@type": "ItemList",
      name: collection.title,
      description: collection.description,
      url: abs(url),
      numberOfItems: itemListElements.length,
      itemListElement: itemListElements,
    },
    ...(collection.faq.length
      ? [
          {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: collection.faq.map((item) => ({
              "@type": "Question",
              name: item.q,
              acceptedAnswer: { "@type": "Answer", text: item.a },
            })),
          },
        ]
      : []),
  ];

  return (
    <>
      <Header />
      <main className="oa-frame">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson(jsonLd) }} />

        <section className="px-4 py-8 sm:px-8 lg:px-12 lg:py-12">
          <Link
            href="/top"
            className="inline-flex items-center gap-1.5 font-mono text-xs text-muted transition-colors hover:text-foreground"
          >
            <span aria-hidden="true">←</span> Tất cả bảng xếp hạng
          </Link>

          <h1 className="mt-4 max-w-4xl text-3xl font-bold leading-[1.12] tracking-[-0.035em] text-foreground sm:text-[2.5rem]">
            {collection.title}
          </h1>

          <p className="mt-3 font-mono text-xs text-muted">
            Ngach.app · Cập nhật <time dateTime={collection.updatedAt}>{viDate(collection.updatedAt)}</time> · {collection.countLabel}
          </p>

          <p className="mt-5 max-w-[66ch] text-[16px] leading-[1.72] text-foreground/90">
            {collection.lead}
          </p>

          <p className="mt-4 text-xs text-muted">
            Một số liên kết trên trang có thể là liên kết tiếp thị. Thứ tự xếp hạng dựa trên dữ liệu công bố và không nhận tài trợ.
          </p>
        </section>

        <section className="oa-band px-4 py-7 sm:px-8 lg:px-12 lg:py-10" aria-label="Bảng dữ liệu so sánh">
          {collection.mode === "products" ? (
            <ProductTable
              products={collection.products}
              from={url}
              showIdea
              reportNiches={reportNiches}
            />
          ) : (
            <div className="overflow-x-auto rounded-[14px] border border-border bg-card">
              <table className="w-full min-w-[44rem] border-collapse text-left text-sm">
                <thead className="border-b border-border bg-surface-subtle/75">
                  <tr>
                    <th scope="col" className="oa-label px-4 py-2.5">Ngách</th>
                    <th scope="col" className="oa-label px-3 py-2.5">Nền tảng</th>
                    <th scope="col" className="oa-label px-3 py-2.5">Mô hình</th>
                    <th scope="col" className="oa-label px-3 py-2.5 text-right">MVP</th>
                    <th scope="col" className="oa-label px-3 py-2.5">Cạnh tranh</th>
                    <th scope="col" className="oa-label px-3 py-2.5 text-right">Dữ liệu</th>
                    <th scope="col" className="oa-label px-4 py-2.5 text-right">Báo cáo</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {collection.ideas.map((idea) => {
                    const meta = formatIdeaMeta(idea);
                    return (
                      <tr key={idea.slug} className="transition-colors hover:bg-hover">
                        <th scope="row" className="px-4 py-3.5 text-left font-normal">
                          <Link href={`/y-tuong/${idea.slug}`} className="group block">
                            <span className="block text-[14px] font-semibold text-foreground group-hover:underline group-hover:underline-offset-4">
                              {idea.title}
                            </span>
                            <span className="mt-0.5 block line-clamp-1 max-w-[38ch] text-[12.5px] text-muted">
                              {idea.tagline}
                            </span>
                          </Link>
                        </th>
                        <td className="px-3 py-3.5 font-mono text-xs text-muted">{meta.platform}</td>
                        <td className="px-3 py-3.5 text-[13px] text-muted">{meta.monetization}</td>
                        <td className="whitespace-nowrap px-3 py-3.5 text-right font-mono text-xs tabular-nums text-foreground">
                          {idea.devTimeWeeks.min}–{idea.devTimeWeeks.max} tuần
                        </td>
                        <td className="px-3 py-3.5 text-[13px] text-muted">{meta.competition}</td>
                        <td className="whitespace-nowrap px-3 py-3.5 text-right font-mono text-xs tabular-nums text-muted">
                          <span className={idea.revenueCount > 0 ? "font-semibold text-good" : ""}>
                            {idea.revenueCount} rev
                          </span>
                          {" · "}
                          <span>{idea.products.length} sp</span>
                        </td>
                        <td className="px-4 py-3.5 text-right">
                          {idea.hasReport ? (
                            <Link
                              href={`/y-tuong/${idea.slug}/bao-cao`}
                              className="inline-flex items-center whitespace-nowrap rounded-[5px] border border-good-border bg-good-bg px-2 py-0.5 font-mono text-[11px] font-medium text-good hover:opacity-85"
                            >
                              Báo cáo thị trường VN →
                            </Link>
                          ) : (
                            <span className="font-mono text-xs text-muted">—</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="oa-band px-4 py-8 sm:px-8 lg:px-12 lg:py-12">
          <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start">
            <div className="max-w-[44rem] space-y-10">
              <div>
                <p className="oa-label">Nhận xét từ dữ liệu</p>
                <h2 className="mt-1.5 text-lg font-bold tracking-[-0.02em] text-foreground">
                  Điểm đáng chú ý khi nghiên cứu nhóm này
                </h2>
                <ul className="mt-4 space-y-3 text-[15px] leading-[1.7] text-foreground/85">
                  {collection.takeaways.map((point, index) => (
                    <li key={point} className="flex items-start gap-3">
                      <span className="mt-1 font-mono text-xs text-muted">0{index + 1}</span>
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {collection.faq.length > 0 && (
                <div className="border-t border-border pt-8">
                  <p className="oa-label">Hỏi đáp nhanh</p>
                  <h2 className="mt-1.5 text-lg font-bold tracking-[-0.02em] text-foreground">Câu hỏi thường gặp</h2>
                  <div className="mt-4 divide-y divide-border border-y border-border">
                    {collection.faq.map((item) => (
                      <details key={item.q} className="group py-4" open>
                        <summary className="cursor-pointer list-none text-[15px] font-semibold text-foreground">
                          {item.q}
                        </summary>
                        <p className="mt-2 text-[14.5px] leading-[1.7] text-muted">{item.a}</p>
                      </details>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <aside className="space-y-4">
              <div className="rounded-[14px] border border-border bg-card p-5">
                <p className="oa-label">Bảng xếp hạng khác</p>
                <ul className="mt-3 divide-y divide-border text-[13.5px]">
                  {others.map((item) => (
                    <li key={item.slug}>
                      <Link
                        href={`/top/${item.slug}`}
                        className="flex items-center justify-between gap-3 py-2.5 font-medium text-foreground transition-colors hover:underline hover:underline-offset-4"
                      >
                        <span className="leading-snug">{item.shortTitle}</span>
                        <span className="shrink-0 font-mono text-xs text-muted">{item.countLabel}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-[14px] border border-border bg-card p-5">
                <p className="oa-label">Minh bạch dữ liệu</p>
                <p className="mt-2 text-[13.5px] leading-relaxed text-muted">
                  Xem cách Ngach.app đối chiếu nguồn Revenue, lượt truy cập và chỉ số App Store / Google Play.
                </p>
                <Link
                  href="/phuong-phap"
                  className="mt-3 inline-flex items-center text-[13.5px] font-semibold text-foreground underline underline-offset-4 hover:opacity-80"
                >
                  Đọc phương pháp đối chiếu →
                </Link>
              </div>
            </aside>
          </div>
        </section>
      </main>
    </>
  );
}
