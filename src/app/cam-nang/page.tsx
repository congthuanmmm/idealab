import type { Metadata } from "next";
import Link from "next/link";
import { Header } from "@/components/Header";
import { EntryList, MENU, crumbs, ldJson } from "@/components/CamNang";
import { GROUPS, GROUP_KEYS, entries } from "@/lib/camnang";

export const metadata: Metadata = {
  title: `${MENU}: tự làm app và SaaS bằng AI`,
  description:
    "Cẩm nang tiếng Việt cho người tự làm app và SaaS bằng AI: thuật ngữ, hướng dẫn từng bước và hỏi đáp, từ tìm ý tưởng tới thu tiền và phân phối.",
  alternates: { canonical: "/cam-nang" },
};

export default function CamNangIndex() {
  return (
    <>
      <Header />
      <main className="mx-auto max-w-5xl px-4 pt-8 pb-16">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: ldJson([
              { "@context": "https://schema.org", "@type": "CollectionPage", name: MENU, description: metadata.description },
              crumbs([
                ["Ngach.app", "/"],
                [MENU, "/cam-nang"],
              ]),
            ]),
          }}
        />
        <h1 className="text-center text-3xl font-extrabold leading-[1.12] tracking-[-0.03em] text-foreground sm:text-4xl">{MENU}</h1>
        <p className="mx-auto mt-3 max-w-[65ch] text-center text-base leading-[1.7] text-muted">{metadata.description}</p>
        {GROUP_KEYS.map((g) =>
          entries(g).length ? (
            <section key={g} className="mt-14">
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-border pb-3">
                <h2 className="text-xl font-bold tracking-[-0.02em] text-foreground">{GROUPS[g].label}</h2>
                <Link
                  href={`/cam-nang/${g}`}
                  className="inline-flex min-h-11 items-center text-sm font-semibold text-accent transition-colors duration-200 hover:text-accent-hover hover:underline hover:underline-offset-4"
                >
                  Xem tất cả ({entries(g).length}) →
                </Link>
              </div>
              <p className="mt-3 max-w-[65ch] text-base text-muted">{GROUPS[g].intro}</p>
              <EntryList items={entries(g).slice(0, 4)} />
            </section>
          ) : null,
        )}
      </main>
    </>
  );
}
