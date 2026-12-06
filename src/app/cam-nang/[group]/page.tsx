import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Header } from "@/components/Header";
import { EntryList, MENU, crumbs, ldJson } from "@/components/CamNang";
import { GROUPS, GROUP_KEYS, entries, isGroup } from "@/lib/camnang";

export const dynamicParams = false;
export const generateStaticParams = () => GROUP_KEYS.filter((g) => entries(g).length).map((group) => ({ group }));

export async function generateMetadata({ params }: { params: Promise<{ group: string }> }): Promise<Metadata> {
  const { group } = await params;
  if (!isGroup(group)) return {};
  const g = GROUPS[group];
  return { title: `${g.label} · ${MENU}`, description: g.intro, alternates: { canonical: `/cam-nang/${group}` } };
}

export default async function GroupPage({ params }: { params: Promise<{ group: string }> }) {
  const { group } = await params;
  if (!isGroup(group)) notFound();
  const g = GROUPS[group];
  return (
    <>
      <Header />
      <main className="mx-auto max-w-5xl px-4 pb-16">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson([{ "@context": "https://schema.org", "@type": group === "thuat-ngu" ? "DefinedTermSet" : "CollectionPage", name: `${g.label} · ${MENU}`, description: g.intro }, crumbs([["Ngach.app", "/"], [MENU, "/cam-nang"], [g.label, `/cam-nang/${group}`]])]) }} />
        <h1 className="text-gradient mt-6 text-3xl font-bold">{g.label}</h1>
        <p className="mt-3 max-w-2xl text-muted">{g.intro}</p>
        <EntryList items={entries(group)} />
      </main>
    </>
  );
}
