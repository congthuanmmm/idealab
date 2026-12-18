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
    step: guide.steps.map((s, i) => ({
      "@type": "HowToStep",
      position: i + 1,
      name: s.title,
      text: s.summary,
      url: abs(`/bat-dau#buoc-${i + 1}`),
    })),
  },
  crumbs([
    ["Ngach.app", "/"],
    ["Bắt đầu", "/bat-dau"],
  ]),
];

function ArticleLink({ r, strong = false }: { r: string; strong?: boolean }) {
  const e = resolveRef(r);
  if (!e) return null;
  return (
    <Link
      href={entryHref(e)}
      className={
        strong
          ? "text-base font-semibold text-foreground underline decoration-border underline-offset-4 transition-colors duration-200 hover:text-accent hover:decoration-accent"
          : "text-base text-muted transition-colors duration-200 hover:text-accent hover:underline hover:underline-offset-4"
      }
    >
      {e.title}
    </Link>
  );
}

export default function BatDau() {
  return (
    <>
      <Header />
      <main className="oa-frame px-4 py-8 sm:px-8 lg:px-12 lg:py-12">
        <div className="mx-auto max-w-3xl">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson(ld) }} />
        <h1 className="text-center text-3xl font-extrabold leading-[1.12] tracking-[-0.03em] text-foreground sm:text-4xl">
          {guide.title}
        </h1>
        <p className="mt-4 text-center text-base leading-[1.7] text-muted">{guide.intro}</p>

        <nav aria-label="Các bước" className="mt-8 border-y border-border py-5 text-base">
          <p className="font-bold text-foreground">Lộ trình {guide.steps.length} bước</p>
          <ol className="mt-2.5 list-decimal space-y-1.5 pl-5 text-muted">
            {guide.steps.map((s, i) => (
              <li key={s.id}>
                <a
                  href={`#buoc-${i + 1}`}
                  className="transition-colors duration-200 hover:text-accent hover:underline hover:underline-offset-4"
                >
                  {s.title}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <ol className="mt-10 divide-y divide-border">
          {guide.steps.map((s, i) => {
            const [primaryAction, ...secondaryActions] = s.actions;
            return (
              <li key={s.id} id={`buoc-${i + 1}`} className="scroll-mt-20 py-9 first:pt-2">
                <h2 className="text-xl font-bold tracking-[-0.02em] text-foreground">
                  <span className="mr-2 tabular-nums text-accent">{i + 1}.</span>
                  {s.title}
                </h2>
                <p className="mt-3 text-base leading-[1.7] text-muted">{s.summary}</p>

                {primaryAction ? (
                  <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3">
                    <Link
                      href={primaryAction.href}
                      className="inline-flex min-h-11 items-center rounded-lg bg-accent px-5 text-sm font-semibold text-accent-foreground transition-[background-color,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-accent-hover active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                    >
                      {primaryAction.label}
                    </Link>
                    {primaryAction.note ? <span className="text-sm text-muted">{primaryAction.note}</span> : null}
                    {secondaryActions.map((a) => (
                      <Link
                        key={a.href + a.label}
                        href={a.href}
                        className="inline-flex min-h-11 items-center text-sm font-semibold text-accent underline underline-offset-4 transition-colors duration-200 hover:text-accent-hover"
                      >
                        {a.label} →
                      </Link>
                    ))}
                  </div>
                ) : null}

                <div className="mt-6 space-y-4">
                  <div>
                    <h3 className="text-sm font-semibold text-muted">Bài nên đọc ngay</h3>
                    <p className="mt-1">
                      <ArticleLink r={s.must} strong />
                    </p>
                  </div>
                  {s.more.length ? (
                    <div>
                      <h3 className="text-sm font-semibold text-muted">Đọc thêm khi cần</h3>
                      <ul className="mt-1.5 space-y-1.5">
                        {s.more.map((r) => (
                          <li key={r}>
                            <ArticleLink r={r} />
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                </div>

                {s.carry ? (
                  <div className="mt-6 border-l-2 border-accent bg-surface-subtle/60 py-3.5 pl-4 pr-4">
                    <h3 className="text-base font-bold text-foreground">Ghi lại trước khi sang bước {i + 2}</h3>
                    <ul className="mt-2 list-disc space-y-1.5 pl-5 text-base leading-[1.65] text-muted">
                      {s.carry.map((c) => (
                        <li key={c}>{c}</li>
                      ))}
                    </ul>
                  </div>
                ) : null}
              </li>
            );
          })}
        </ol>

        <p className="mt-10 border-t border-border pt-6 text-sm text-muted">
          Số liệu lấy từ đâu và độ tin cậy ra sao: xem{" "}
          <Link href="/phuong-phap" className="font-medium text-accent underline underline-offset-4 hover:text-accent-hover">
            Phương pháp
          </Link>
          .
        </p>
        </div>
      </main>
    </>
  );
}
