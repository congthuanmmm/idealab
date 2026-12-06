import type { Metadata } from "next";
import Link from "next/link";
import { Header } from "@/components/Header";
import { EntryList, MENU, crumbs, ldJson } from "@/components/CamNang";
import { GROUPS, GROUP_KEYS, entries } from "@/lib/camnang";

export const metadata: Metadata = {
  title: `${MENU}: tự làm app và SaaS bằng AI`,
  description: "Cẩm nang tiếng Việt cho người tự làm app và SaaS bằng AI: thuật ngữ, hướng dẫn từng bước và hỏi đáp, từ tìm ý tưởng tới thu tiền và phân phối.",
  alternates: { canonical: "/cam-nang" },
};

export default function CamNangIndex() {
  return (
    <>
      <Header />
      <main className="mx-auto max-w-5xl px-4 pb-16">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson([{ "@context": "https://schema.org", "@type": "CollectionPage", name: MENU, description: metadata.description }, crumbs([["Ngach.app", "/"], [MENU, "/cam-nang"]])]) }} />
        <h1 className="text-gradient mt-6 text-3xl font-bold sm:text-4xl">{MENU}</h1>
        <p className="mt-3 max-w-2xl text-muted">{metadata.description}</p>
        {GROUP_KEYS.map((g) => entries(g).length ? (
          <section key={g} className="mt-12">
            <div className="flex items-baseline justify-between">
              <h2 className="text-xl font-bold">{GROUPS[g].label}</h2>
              <Link href={`/cam-nang/${g}`} className="text-sm text-muted hover:text-foreground">Xem tất cả →</Link>
            </div>
            <p className="mt-1 text-sm text-muted">{GROUPS[g].intro}</p>
            <EntryList items={entries(g).slice(0, 4)} />
          </section>
        ) : null)}
      </main>
    </>
  );
}
