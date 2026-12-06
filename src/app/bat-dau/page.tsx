import type { Metadata } from "next";
import Link from "next/link";
import { Header } from "@/components/Header";
import { abs, crumbs, ldJson } from "@/components/CamNang";
import { guide, resolveRef } from "@/lib/bat-dau";
import { entryHref } from "@/lib/camnang";

export const metadata: Metadata = {
  title: guide.title,
  description: guide.description,
  alternates: { canonical: "/bat-dau" },
  openGraph: { type: "article", title: guide.title, description: guide.description, url: "/bat-dau" },
};

const ld = [
  {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: guide.title,
    description: guide.description,
    inLanguage: "vi",
    step: guide.steps.map((s, i) => ({ "@type": "HowToStep", position: i + 1, name: s.title, text: s.summary, url: abs(`/bat-dau#buoc-${i + 1}`) })),
  },
  crumbs([["Ngach.app", "/"], ["Bắt đầu", "/bat-dau"]]),
];

function ArticleLink({ r, strong = false }: { r: string; strong?: boolean }) {
  const e = resolveRef(r);
  if (!e) return null;
  return (
    <Link href={entryHref(e)} className={strong ? "font-bold hover:underline" : "text-muted hover:text-foreground hover:underline"}>
      {e.title}
    </Link>
  );
}

export default function BatDau() {
  return (
    <>
      <Header />
      <main className="mx-auto max-w-3xl px-4 pb-16">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson(ld) }} />
        <h1 className="text-gradient mt-6 text-3xl font-bold leading-tight sm:text-4xl">{guide.title}</h1>
        <p className="mt-4 text-lg leading-relaxed">{guide.intro}</p>

        <nav aria-label="Các bước" className="mt-8 rounded-xl border border-border bg-card p-5 text-sm">
          <p className="font-bold">{guide.steps.length} bước</p>
          <ol className="mt-2 list-decimal space-y-1 pl-5 text-muted">
            {guide.steps.map((s, i) => (
              <li key={s.id}><a href={`#buoc-${i + 1}`} className="hover:text-foreground">{s.title}</a></li>
            ))}
          </ol>
        </nav>

        <ol className="mt-10 space-y-6">
          {guide.steps.map((s, i) => (
            <li key={s.id} id={`buoc-${i + 1}`} className="scroll-mt-6 rounded-xl border border-border bg-card p-5 sm:p-6">
              <p className="text-xs font-semibold uppercase tracking-widest text-muted">Bước {i + 1}/{guide.steps.length}</p>
              <h2 className="mt-1 text-xl font-bold sm:text-2xl">{s.title}</h2>
              <p className="mt-3 leading-relaxed text-foreground/85">{s.summary}</p>

              {s.actions.length ? (
                <div className="mt-4 flex flex-wrap gap-2">
                  {s.actions.map((a) => (
                    <Link key={a.href + a.label} href={a.href} className="inline-flex min-h-11 flex-col justify-center rounded-md bg-foreground px-4 py-1.5 text-sm font-bold text-background transition hover:opacity-85 active:scale-95">
                      {a.label}
                      {a.note ? <span className="text-xs font-normal opacity-70">{a.note}</span> : null}
                    </Link>
                  ))}
                </div>
              ) : null}

              <div className="mt-5 border-t border-border pt-4">
                <p className="text-xs uppercase tracking-widest text-muted">Đọc ngay</p>
                <p className="mt-1"><ArticleLink r={s.must} strong /></p>
                {s.more.length ? (
                  <>
                    <p className="mt-4 text-xs uppercase tracking-widest text-muted">Đọc thêm khi cần</p>
                    <ul className="mt-1 space-y-1 text-sm">
                      {s.more.map((r) => <li key={r}><ArticleLink r={r} /></li>)}
                    </ul>
                  </>
                ) : null}
              </div>

              {s.carry ? (
                <div className="mt-5 rounded-lg border border-border p-4">
                  <p className="text-sm font-bold">Ghi lại trước khi sang bước {i + 2}</p>
                  <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-foreground/85">
                    {s.carry.map((c) => <li key={c}>{c}</li>)}
                  </ul>
                </div>
              ) : null}
            </li>
          ))}
        </ol>

        <p className="mt-10 text-sm text-muted">
          Số liệu lấy từ đâu và độ tin cậy ra sao: xem <Link href="/phuong-phap" className="underline underline-offset-4 hover:text-foreground">Phương pháp</Link>.
        </p>
      </main>
    </>
  );
}
