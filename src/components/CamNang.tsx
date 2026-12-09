import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Header } from "@/components/Header";
import { NicheSelector } from "@/components/NicheSelector";
import { STEP_COUNT, stepAnchor, stepOfEntry } from "@/lib/bat-dau";
import { GROUPS, entries, entry, entryHref, relatedEntries, type Group, type Img } from "@/lib/camnang";
import { getIdea } from "@/lib/content";
import { SITE_URL } from "@/lib/site";

const abs = (p: string) => `${SITE_URL}${p}`;
const ldJson = (o: object) => JSON.stringify(o).replace(/</g, "\\u003c");
const crumbs = (items: [string, string][]) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: items.map(([name, p], i) => ({ "@type": "ListItem", position: i + 1, name, item: abs(p) })),
});
export const MENU = "Cẩm nang Vibe Code";

export function Figure({ img, priority = false }: { img: Img; priority?: boolean }) {
  return (
    <figure className="mt-6">
      <Image
        src={img.src}
        alt={img.alt}
        width={img.width}
        height={img.height}
        priority={priority}
        sizes="(max-width: 768px) 100vw, 768px"
        className="h-auto w-full rounded-xl border border-border bg-card dark:brightness-95"
      />
      {img.caption || img.credit ? (
        <figcaption className="mt-2.5 text-sm text-muted">
          {img.caption}
          {img.credit ? (
            <>
              {" "}
              {img.caption ? "· " : ""}
              {img.creditUrl ? (
                <a href={img.creditUrl} rel="nofollow noopener" target="_blank" className="underline-offset-2 hover:underline">
                  {img.credit}
                </a>
              ) : (
                img.credit
              )}
            </>
          ) : null}
        </figcaption>
      ) : null}
    </figure>
  );
}

export function entryMetadata(group: Group, slug: string): Metadata {
  const e = entry(group, slug);
  if (!e) return {};
  const url = entryHref(e);
  const images = e.cover ? [e.cover.src] : undefined;
  return {
    title: e.title,
    description: e.description,
    alternates: { canonical: url },
    openGraph: { type: "article", title: e.title, description: e.description, url, images },
    twitter: { card: "summary_large_image", images },
  };
}

export function EntryPage({ group, slug }: { group: Group; slug: string }) {
  const e = entry(group, slug);
  if (!e) notFound();
  const g = GROUPS[group];
  const url = entryHref(e);
  const ld: object[] = [
    group === "thuat-ngu"
      ? { "@context": "https://schema.org", "@type": "DefinedTerm", name: e.title, description: e.answer, url: abs(url), inDefinedTermSet: abs(`/cam-nang/${group}`) }
      : {
          "@context": "https://schema.org",
          "@type": "Article",
          headline: e.title,
          description: e.description,
          url: abs(url),
          mainEntityOfPage: abs(url),
          dateModified: e.updated,
          inLanguage: "vi",
          image: e.cover ? abs(e.cover.src) : undefined,
          publisher: { "@type": "Organization", name: "Ngach.app", url: SITE_URL },
        },
    crumbs([
      ["Ngach.app", "/"],
      [MENU, "/cam-nang"],
      [g.label, `/cam-nang/${group}`],
      [e.title, url],
    ]),
  ];
  if (e.faq.length) {
    ld.push({
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: e.faq.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    });
  }
  const related = relatedEntries(e);
  const flow = stepOfEntry(e);
  const ideas = e.ideas.flatMap((s) => getIdea(s) ?? []);

  return (
    <>
      <Header />
      <main className="mx-auto max-w-3xl px-4 pt-6 pb-16">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson(ld) }} />
        <nav aria-label="Breadcrumb" className="text-sm text-muted">
          <Link href="/cam-nang" className="transition-colors duration-200 hover:text-foreground">
            {MENU}
          </Link>{" "}
          <span aria-hidden="true">/</span>{" "}
          <Link href={`/cam-nang/${group}`} className="transition-colors duration-200 hover:text-foreground">
            {g.label}
          </Link>
        </nav>

        <h1 className="mt-5 text-center text-3xl font-extrabold leading-[1.14] tracking-[-0.03em] text-foreground sm:text-4xl">
          {e.title}
        </h1>
        <p className="mt-3 text-center text-sm text-muted">
          Cập nhật <time dateTime={e.updated}>{new Date(e.updated).toLocaleDateString("vi-VN")}</time>
          {flow ? (
            <>
              {" · "}
              <Link href={stepAnchor(flow.number)} className="font-medium text-accent hover:underline hover:underline-offset-4">
                Bước {flow.number}/{STEP_COUNT}: {flow.step.title}
              </Link>
            </>
          ) : null}
        </p>

        <p className="mx-auto mt-6 max-w-[65ch] text-center text-base font-medium leading-[1.7] text-foreground">{e.answer}</p>
        {e.cover ? <Figure img={e.cover} priority /> : null}

        {e.sections.length > 2 ? (
          <nav aria-label="Mục lục" className="mt-8 border-y border-border py-5 text-base">
            <p className="font-bold text-foreground">Mục lục</p>
            <ol className="mt-2.5 list-decimal space-y-1.5 pl-5 text-muted">
              {e.sections.map((s, i) => (
                <li key={s.heading}>
                  <a
                    href={`#muc-${i + 1}`}
                    className="transition-colors duration-200 hover:text-accent hover:underline hover:underline-offset-4"
                  >
                    {s.heading}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        ) : null}

        <article className="mt-10 space-y-10">
          {e.sections.map((s, i) => (
            <section key={s.heading} id={`muc-${i + 1}`} className="scroll-mt-20">
              {i === Math.floor(e.sections.length / 2) && i > 0 && ideas[0] ? (
                <IdeaCta slug={ideas[0].slug} title={ideas[0].title} count={ideas[0].products.length} />
              ) : null}
              <h2 className="text-xl font-bold tracking-[-0.02em] text-foreground">{s.heading}</h2>
              {s.paragraphs?.map((p) => (
                <p key={p} className="mt-3 max-w-[65ch] text-base leading-[1.7] text-muted">
                  {p}
                </p>
              ))}
              {s.bullets?.length ? (
                <ul className="mt-3 max-w-[65ch] list-disc space-y-2 pl-5 text-base leading-[1.7] text-muted">
                  {s.bullets.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
              ) : null}
              {s.image ? <Figure img={s.image} /> : null}
            </section>
          ))}

          {group === "huong-dan" && slug === "xac-thuc-y-tuong-7-ngay" && (
            <NicheSelector
              articlePath={url}
              intro="Bộ chọn lọc các ngách app theo nền tảng, thời gian và mô hình kiếm tiền. Mở một ngách phù hợp để xem sản phẩm thật và số liệu công bố, rồi chọn một giả thuyết để kiểm chứng."
            />
          )}

          {e.table ? (
            <div className="overflow-x-auto rounded-xl border border-border bg-card">
              <table className="w-full min-w-[520px] text-left text-sm">
                <thead>
                  <tr className="border-b border-border bg-surface-subtle/60">
                    {e.table.columns.map((c) => (
                      <th key={c} className="px-4 py-3 font-semibold text-foreground">
                        {c}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {e.table.rows.map((r) => (
                    <tr key={r[0]} className="border-b border-border last:border-0">
                      {r.map((c, i) => (
                        <td key={i} className={`px-4 py-3 text-base ${i ? "text-muted" : "font-semibold text-foreground"}`}>
                          {c}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : null}

          {e.faq.length ? (
            <section>
              <h2 className="text-xl font-bold tracking-[-0.02em] text-foreground">Câu hỏi thường gặp</h2>
              <div className="mt-4 divide-y divide-border border-y border-border">
                {e.faq.map((f) => (
                  <details key={f.q} className="group py-4">
                    <summary className="cursor-pointer list-none text-base font-semibold text-foreground transition-colors duration-200 hover:text-accent">
                      {f.q}
                    </summary>
                    <p className="mt-2.5 max-w-[65ch] text-base leading-[1.7] text-muted">{f.a}</p>
                  </details>
                ))}
              </div>
            </section>
          ) : null}

          {e.sources.length ? (
            <section className="border-t border-border pt-6">
              <h2 className="text-base font-bold text-foreground">Nguồn tham khảo</h2>
              <ul className="mt-2.5 space-y-2 text-sm">
                {e.sources.map((s) => (
                  <li key={s.url}>
                    <a
                      href={s.url}
                      rel="nofollow noopener"
                      target="_blank"
                      className="text-accent underline-offset-4 transition-colors duration-200 hover:text-accent-hover hover:underline"
                    >
                      {s.label}
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </article>

        {ideas.length ? (
          <section className="mt-14 border-t border-border pt-6">
            <h2 className="text-xl font-bold tracking-[-0.02em] text-foreground">Ngách liên quan trên Ngach.app</h2>
            <ul className="mt-3 divide-y divide-border border-y border-border">
              {ideas.map((i) => (
                <li key={i.slug}>
                  <Link
                    href={`/y-tuong/${i.slug}`}
                    className="flex min-h-11 items-center justify-between gap-4 py-3 text-base font-semibold text-foreground transition-colors duration-200 hover:text-accent"
                  >
                    <span>{i.title}</span>
                    <span aria-hidden="true" className="text-muted">
                      →
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        {flow?.next ? (
          <section className="mt-10 border-l-2 border-accent bg-surface-subtle/60 py-4 pl-5 pr-4">
            <h2 className="text-base font-bold text-foreground">Bước tiếp theo trong lộ trình</h2>
            <Link
              href={stepAnchor(flow.number + 1)}
              className="mt-1.5 inline-flex min-h-11 items-center text-base font-semibold text-accent underline underline-offset-4 transition-colors duration-200 hover:text-accent-hover"
            >
              {flow.next.title} →
            </Link>
          </section>
        ) : null}

        {related.length ? (
          <section className="mt-12 border-t border-border pt-6">
            <h2 className="text-xl font-bold tracking-[-0.02em] text-foreground">Đọc tiếp</h2>
            <ul className="mt-3 space-y-2 text-base">
              {related.map((r) => (
                <li key={entryHref(r)}>
                  <Link
                    href={entryHref(r)}
                    className="text-muted transition-colors duration-200 hover:text-accent hover:underline hover:underline-offset-4"
                  >
                    {r.title}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </main>
    </>
  );
}

function IdeaCta({ slug, title, count }: { slug: string; title: string; count: number }) {
  return (
    <aside className="mb-10 rounded-xl border border-accent/25 bg-accent-soft p-6">
      <h3 className="text-xl font-bold tracking-[-0.02em] text-foreground">{title}</h3>
      <p className="mt-1.5 max-w-[60ch] text-base leading-relaxed text-muted">
        Xem {count} sản phẩm đang có doanh thu trong ngách này, kèm lượt truy cập và nguồn đối chiếu.
      </p>
      <Link
        href={`/y-tuong/${slug}`}
        className="mt-4 inline-flex min-h-11 items-center rounded-lg bg-accent px-5 text-sm font-semibold text-accent-foreground transition-[background-color,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-accent-hover active:scale-[0.98]"
      >
        Xem số liệu ngách →
      </Link>
    </aside>
  );
}

export function EntryList({ items }: { items: ReturnType<typeof entries> }) {
  return (
    <div className="mt-6 grid gap-5 sm:grid-cols-2">
      {items.map((e) => (
        <Link
          key={entryHref(e)}
          href={entryHref(e)}
          className="group animate-fade-in overflow-hidden rounded-xl border border-border bg-card transition-[transform,border-color] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 hover:border-accent/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          {e.cover ? (
            <div className="overflow-hidden border-b border-border bg-surface-subtle">
              <Image
                src={e.cover.src}
                alt={e.cover.alt}
                width={e.cover.width}
                height={e.cover.height}
                sizes="(max-width: 640px) 100vw, 480px"
                className="aspect-[16/9] w-full object-cover transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.02] dark:brightness-95"
              />
            </div>
          ) : null}
          <div className="p-5">
            <h3 className="text-base font-bold text-foreground transition-colors duration-200 group-hover:text-accent">
              {e.title}
            </h3>
            <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted">{e.description}</p>
          </div>
        </Link>
      ))}
    </div>
  );
}

export { crumbs, ldJson, abs };
