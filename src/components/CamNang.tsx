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
      <Image src={img.src} alt={img.alt} width={img.width} height={img.height} priority={priority} sizes="(max-width: 768px) 100vw, 768px" className="h-auto w-full rounded-xl border border-border bg-card" />
      {img.caption || img.credit ? (
        <figcaption className="mt-2 text-xs text-muted">
          {img.caption}
          {img.credit ? <> {img.caption ? "· " : ""}{img.creditUrl ? <a href={img.creditUrl} rel="nofollow noopener" target="_blank" className="underline-offset-2 hover:underline">{img.credit}</a> : img.credit}</> : null}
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
  return { title: e.title, description: e.description, alternates: { canonical: url }, openGraph: { type: "article", title: e.title, description: e.description, url, images }, twitter: { card: "summary_large_image", images } };
}

export function EntryPage({ group, slug }: { group: Group; slug: string }) {
  const e = entry(group, slug);
  if (!e) notFound();
  const g = GROUPS[group];
  const url = entryHref(e);
  const ld: object[] = [
    group === "thuat-ngu"
      ? { "@context": "https://schema.org", "@type": "DefinedTerm", name: e.title, description: e.answer, url: abs(url), inDefinedTermSet: abs(`/cam-nang/${group}`) }
      : { "@context": "https://schema.org", "@type": "Article", headline: e.title, description: e.description, url: abs(url), mainEntityOfPage: abs(url), dateModified: e.updated, inLanguage: "vi", image: e.cover ? abs(e.cover.src) : undefined, publisher: { "@type": "Organization", name: "Ngach.app", url: SITE_URL } },
    crumbs([["Ngach.app", "/"], [MENU, "/cam-nang"], [g.label, `/cam-nang/${group}`], [e.title, url]]),
  ];
  if (e.faq.length) ld.push({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: e.faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) });
  const related = relatedEntries(e);
  const flow = stepOfEntry(e);
  const ideas = e.ideas.flatMap((s) => getIdea(s) ?? []);
  return (
    <>
      <Header />
      <main className="mx-auto max-w-3xl px-4 pb-16">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson(ld) }} />
        <nav aria-label="Breadcrumb" className="mt-4 text-xs text-muted">
          <Link href="/cam-nang" className="hover:text-foreground">{MENU}</Link> / <Link href={`/cam-nang/${group}`} className="hover:text-foreground">{g.label}</Link>
        </nav>
        {flow ? (
          <p className="mt-4 text-xs text-muted">
            <Link href={stepAnchor(flow.number)} className="font-semibold text-foreground hover:underline">Bước {flow.number}/{STEP_COUNT} · {flow.step.title}</Link>
            {" "}trong <Link href="/bat-dau" className="underline underline-offset-2 hover:text-foreground">quy trình Bắt đầu</Link>
          </p>
        ) : null}
        <h1 className="text-gradient mt-4 text-3xl font-bold leading-tight sm:text-4xl">{e.title}</h1>
        <p className="mt-3 text-xs text-muted">Cập nhật <time dateTime={e.updated}>{new Date(e.updated).toLocaleDateString("vi-VN")}</time></p>
        <p className="mt-6 text-lg leading-relaxed">{e.answer}</p>
        {e.cover ? <Figure img={e.cover} priority /> : null}
        {e.sections.length > 2 ? (
          <nav aria-label="Mục lục" className="mt-8 rounded-xl border border-border bg-card p-5 text-sm">
            <p className="font-bold">Mục lục</p>
            <ol className="mt-2 list-decimal space-y-1 pl-5 text-muted">{e.sections.map((s, i) => <li key={s.heading}><a href={`#muc-${i + 1}`} className="hover:text-foreground">{s.heading}</a></li>)}</ol>
          </nav>
        ) : null}
        <article className="mt-10 space-y-10">
          {e.sections.map((s, i) => (
            <section key={s.heading} id={`muc-${i + 1}`} className="scroll-mt-6">
              {i === Math.floor(e.sections.length / 2) && i > 0 && ideas[0] ? <IdeaCta slug={ideas[0].slug} title={ideas[0].title} /> : null}
              <h2 className="text-xl font-bold sm:text-2xl">{s.heading}</h2>
              {s.paragraphs?.map((p) => <p key={p} className="mt-3 leading-relaxed text-foreground/85">{p}</p>)}
              {s.bullets?.length ? <ul className="mt-3 list-disc space-y-2 pl-5 leading-relaxed text-foreground/85">{s.bullets.map((b) => <li key={b}>{b}</li>)}</ul> : null}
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
                <thead><tr className="border-b border-border">{e.table.columns.map((c) => <th key={c} className="px-4 py-3 font-bold">{c}</th>)}</tr></thead>
                <tbody>{e.table.rows.map((r) => <tr key={r[0]} className="border-b border-border last:border-0">{r.map((c, i) => <td key={i} className={`px-4 py-3 ${i ? "text-muted" : "font-bold"}`}>{c}</td>)}</tr>)}</tbody>
              </table>
            </div>
          ) : null}
          {e.faq.length ? (
            <section>
              <h2 className="text-xl font-bold sm:text-2xl">Câu hỏi thường gặp</h2>
              <div className="mt-4 divide-y divide-border rounded-xl border border-border bg-card">
                {e.faq.map((f) => (
                  <details key={f.q} className="p-5">
                    <summary className="cursor-pointer list-none font-bold">{f.q}</summary>
                    <p className="mt-2 leading-relaxed text-muted">{f.a}</p>
                  </details>
                ))}
              </div>
            </section>
          ) : null}
          {e.sources.length ? (
            <section>
              <h2 className="text-base font-bold">Nguồn tham khảo</h2>
              <ul className="mt-2 space-y-1 text-sm">{e.sources.map((s) => <li key={s.url}><a href={s.url} rel="nofollow noopener" target="_blank" className="text-muted underline-offset-2 hover:text-foreground hover:underline">{s.label}</a></li>)}</ul>
            </section>
          ) : null}
        </article>
        {ideas.length ? (
          <div className="mt-14 rounded-xl border border-border bg-card p-6">
            <p className="text-xs uppercase tracking-widest text-muted">Ý tưởng liên quan trên Ngach.app</p>
            <ul className="mt-3 space-y-2">{ideas.map((i) => <li key={i.slug}><Link href={`/y-tuong/${i.slug}`} className="font-bold hover:underline">{i.title} →</Link></li>)}</ul>
          </div>
        ) : null}
        {flow?.next ? (
          <div className="mt-10 rounded-xl border border-border bg-card p-5">
            <p className="text-xs uppercase tracking-widest text-muted">Bước tiếp theo</p>
            <Link href={stepAnchor(flow.number + 1)} className="mt-1 inline-block font-bold hover:underline">{flow.next.title} →</Link>
          </div>
        ) : null}
        {related.length ? (
          <div className="mt-10">
            <p className="text-xs uppercase tracking-widest text-muted">Đọc tiếp</p>
            <ul className="mt-3 space-y-2">{related.map((r) => <li key={entryHref(r)}><Link href={entryHref(r)} className="hover:underline">{r.title}</Link></li>)}</ul>
          </div>
        ) : null}
      </main>
    </>
  );
}

function IdeaCta({ slug, title }: { slug: string; title: string }) {
  return (
    <aside className="mb-10 rounded-xl border border-border bg-card p-6 text-center">
      <p className="text-xs uppercase tracking-widest text-muted">Xem sản phẩm thật</p>
      <p className="mx-auto mt-2 max-w-md text-lg font-bold">{title}: 6 sản phẩm đang có doanh thu, kèm traffic và nguồn</p>
      <Link href={`/y-tuong/${slug}`} className="btn-primary mt-4 inline-block rounded-md bg-foreground px-5 py-2 font-bold text-background transition hover:opacity-85 active:scale-95">Xem ngách →</Link>
    </aside>
  );
}

export function EntryList({ items }: { items: ReturnType<typeof entries> }) {
  return (
    <div className="mt-8 grid gap-4 sm:grid-cols-2">
      {items.map((e) => (
        <Link key={entryHref(e)} href={entryHref(e)} className="group animate-fade-in overflow-hidden rounded-xl border border-border bg-card transition hover:-translate-y-0.5 hover:border-foreground/40">
          {e.cover ? <Image src={e.cover.src} alt={e.cover.alt} width={e.cover.width} height={e.cover.height} sizes="(max-width: 640px) 100vw, 480px" className="aspect-[16/9] w-full object-cover" /> : null}
          <div className="p-5">
            <p className="text-xs uppercase tracking-widest text-muted">{GROUPS[e.group].kicker}</p>
            <p className="mt-1 font-bold">{e.title}</p>
            <p className="mt-2 line-clamp-2 text-sm text-muted">{e.description}</p>
          </div>
        </Link>
      ))}
    </div>
  );
}

export { crumbs, ldJson, abs };
