import { notFound } from "next/navigation";
import { EntryPage, entryMetadata } from "@/components/CamNang";
import { GROUP_KEYS, entries, isGroup } from "@/lib/camnang";

export const dynamicParams = false;
export const generateStaticParams = () => GROUP_KEYS.flatMap((group) => entries(group).map((e) => ({ group, slug: e.slug })));

export async function generateMetadata({ params }: { params: Promise<{ group: string; slug: string }> }) {
  const { group, slug } = await params;
  return isGroup(group) ? entryMetadata(group, slug) : {};
}

export default async function Page({ params }: { params: Promise<{ group: string; slug: string }> }) {
  const { group, slug } = await params;
  if (!isGroup(group)) notFound();
  return <EntryPage group={group} slug={slug} />;
}
