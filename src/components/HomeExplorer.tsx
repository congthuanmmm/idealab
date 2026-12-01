"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import type { Idea } from "@/lib/schema";
import type { ProductWithIdea } from "@/lib/content";
import { COLOR_BG, COLOR_CARD, PLATFORM_VI, usd } from "@/lib/format";
import { ProductTable } from "./ProductTable";

type IdeaCard = Pick<Idea, "slug" | "title" | "tagline" | "emoji" | "color" | "platform" | "keywords"> & { topRevenue: number; count: number };
type Sort = "revenue" | "traffic";
const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d");

export function HomeExplorer({ ideas, products }: { ideas: IdeaCard[]; products: ProductWithIdea[] }) {
  const [q, setQ] = useState("");
  const [kind, setKind] = useState<"all" | "app" | "saas">("all");
  const [sort, setSort] = useState<Sort>("revenue");
  const nq = norm(q.trim());

  const shownIdeas = useMemo(
    () => ideas.filter((i) => !nq || norm([i.title, i.tagline, ...i.keywords.store, ...i.keywords.google].join(" ")).includes(nq)),
    [ideas, nq],
  );
  const shownProducts = useMemo(() => {
    const list = products.filter(
      (p) => (kind === "all" || p.kind === kind) && (!nq || norm([p.name, p.tagline, p.idea.title].join(" ")).includes(nq)),
    );
    const val = (p: ProductWithIdea) => (sort === "revenue" ? p.revenue?.amountUsd ?? -1 : p.traffic?.value ?? -1);
    return [...list].sort((a, b) => val(b) - val(a));
  }, [products, kind, sort, nq]);

  return (
    <>
      <div className="mx-auto mt-8 max-w-xl">
        <label className="flex items-center gap-2 rounded-xl border border-input bg-card px-4 py-3 shadow-sm transition focus-within:border-foreground/50 focus-within:ring-[3px] focus-within:ring-foreground/10">
          <span aria-hidden className="text-muted">⌕</span>
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder='Tìm ý tưởng hoặc sản phẩm, ví dụ "calo", "chatbot"'
            className="w-full bg-transparent text-sm outline-none placeholder:text-muted"
            aria-label="Tìm kiếm"
          />
        </label>
      </div>

      <section id="y-tuong" className="mt-14 scroll-mt-6">
        <h2 className="text-lg font-bold">{shownIdeas.length} ý tưởng có doanh thu thật</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {shownIdeas.map((i, n) => (
            <Link
              key={i.slug}
              href={`/y-tuong/${i.slug}`}
              style={{ "--streak-delay": `${n * 0.6}s` } as React.CSSProperties}
              className={`streak group animate-fade-in rounded-xl border border-border bg-card p-5 transition hover:-translate-y-0.5 hover:border-foreground/40 hover:shadow-md ${COLOR_CARD[i.color]}`}
            >
              <div className="flex items-start gap-3">
                <span className={`grid size-11 shrink-0 place-items-center rounded-lg text-2xl ${COLOR_BG[i.color]}`}>{i.emoji}</span>
                <div className="min-w-0">
                  <div className="font-bold group-hover:underline">{i.title}</div>
                  <p className="mt-1 line-clamp-2 text-sm text-muted">{i.tagline}</p>
                </div>
              </div>
              <div className="mt-4 flex flex-wrap gap-2 text-xs">
                <span className="rounded border border-border px-2 py-0.5 dark:border-white/15">{PLATFORM_VI[i.platform]}</span>
                <span className="rounded border border-border px-2 py-0.5 dark:border-white/15">{i.count} sản phẩm</span>
                <span className="rounded border border-border px-2 py-0.5 dark:border-white/15">Top 1: {usd(i.topRevenue)}/tháng</span>
              </div>
            </Link>
          ))}
          {shownIdeas.length === 0 && <p className="text-sm text-muted">Không có ý tưởng khớp.</p>}
        </div>
      </section>

      <section id="top-san-pham" className="mt-14 scroll-mt-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-bold">Top sản phẩm</h2>
          <div className="flex flex-wrap gap-2 text-xs">
            {(["all", "app", "saas"] as const).map((k) => (
              <button key={k} onClick={() => setKind(k)} className={`rounded-md border px-3 py-1 transition active:scale-95 ${kind === k ? "btn-primary border-foreground bg-foreground text-background dark:border-transparent" : "border-input bg-card hover:border-foreground/40"}`}>
                {k === "all" ? "Tất cả" : k === "app" ? "App" : "SaaS"}
              </button>
            ))}
            <select value={sort} onChange={(e) => setSort(e.target.value as Sort)} className="rounded-md border border-input bg-card px-2 py-1" aria-label="Sắp xếp">
              <option value="revenue">Theo revenue</option>
              <option value="traffic">Theo traffic</option>
            </select>
          </div>
        </div>
        <div className="mt-4">
          <ProductTable products={shownProducts} from="/" showIdea />
        </div>
      </section>
    </>
  );
}
