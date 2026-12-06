"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import type { Idea } from "@/lib/schema";
import type { ProductWithIdea } from "@/lib/content";
import { PLATFORM_VI, monthlyRevenue, monthlyVisits, usd } from "@/lib/format";
import { ProductTable } from "./ProductTable";

type IdeaCard = Pick<Idea, "slug" | "title" | "tagline" | "platform" | "keywords"> & { topRevenue: number; count: number };
type Sort = "revenue" | "traffic";
const featuredNicheCount = 5;
const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d");

export function HomeExplorer({ ideas, products }: { ideas: IdeaCard[]; products: ProductWithIdea[] }) {
  const [q, setQ] = useState("");
  const [kind, setKind] = useState<"all" | "app" | "saas">("all");
  const [sort, setSort] = useState<Sort>("revenue");
  const [showAllIdeas, setShowAllIdeas] = useState(false);
  const nq = norm(q.trim());
  const resetSearch = () => { setQ(""); setKind("all"); };

  const shownIdeas = useMemo(
    () => ideas
      .filter((i) => !nq || norm([i.title, i.tagline, ...i.keywords.store, ...i.keywords.google].join(" ")).includes(nq))
      .sort((a, b) => b.topRevenue - a.topRevenue || a.title.localeCompare(b.title, "vi")),
    [ideas, nq],
  );
  const visibleIdeas = showAllIdeas ? shownIdeas : shownIdeas.slice(0, featuredNicheCount);
  const shownProducts = useMemo(() => {
    const list = products.filter(
      (p) => (kind === "all" || p.kind === kind) && (!nq || norm([p.name, p.tagline, p.idea.title].join(" ")).includes(nq)),
    );
    const val = (p: ProductWithIdea) => (sort === "revenue" ? monthlyRevenue(p) : monthlyVisits(p)) ?? -1;
    return [...list].sort((a, b) => val(b) - val(a));
  }, [products, kind, sort, nq]);

  return (
    <>
      <div className="mx-auto mt-8 max-w-xl">
        <div className="flex items-center gap-2 rounded-xl border border-input bg-card px-4 shadow-sm transition focus-within:border-foreground/50 focus-within:ring-[3px] focus-within:ring-foreground/10">
          <span aria-hidden className="text-muted">⌕</span>
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder='Ví dụ: calo, chatbot, Postiz'
            className="min-h-12 w-full bg-transparent text-sm outline-none placeholder:text-muted"
            aria-label="Tìm ngách hoặc sản phẩm"
          />
          {q && <button type="button" onClick={() => setQ("")} className="min-h-11 shrink-0 rounded-md px-2 text-xs font-semibold text-muted hover:bg-hover hover:text-foreground">Xóa</button>}
        </div>
      </div>

      <section id="y-tuong" className="mt-14 scroll-mt-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xl font-bold">Khám phá ngách</h2>
          <div className="flex flex-wrap items-center gap-x-4">
            <Link href="/bat-dau" className="inline-flex min-h-11 items-center text-sm font-semibold text-indigo-700 underline underline-offset-4 dark:text-indigo-200">Mới vào? Xem quy trình 5 bước</Link>
            <Link href="/cam-nang/huong-dan/xac-thuc-y-tuong-7-ngay#bo-chon-ngach" className="inline-flex min-h-11 items-center text-sm font-semibold text-indigo-700 underline underline-offset-4 dark:text-indigo-200">Mở bộ chọn ngách</Link>
          </div>
        </div>
        {shownIdeas.length ? (
          <ol id="danh-sach-ngach" className="mt-4 divide-y divide-border border-y border-border">
            {visibleIdeas.map((i, n) => (
              <li key={i.slug}>
                <Link
                  href={`/y-tuong/${i.slug}`}
                  className="group grid grid-cols-[1.5rem_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2 px-1 py-3.5 transition-colors hover:bg-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-indigo-400 sm:grid-cols-[1.5rem_minmax(0,1fr)_8rem_9rem_1.25rem] sm:gap-x-5 sm:px-3"
                >
                  <span aria-hidden="true" className="text-center text-sm tabular-nums text-muted">{n + 1}</span>
                  <div className="flex min-w-0 items-center gap-3">
                    <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-lg bg-hover text-base font-bold text-foreground">{i.title.charAt(0).toLocaleUpperCase("vi")}</span>
                    <div className="min-w-0">
                      <div className="font-bold group-hover:underline group-hover:underline-offset-4">{i.title}</div>
                      <p className="line-clamp-2 text-sm text-muted">{i.tagline}</p>
                    </div>
                  </div>
                  <div className="col-start-2 row-start-2 flex flex-wrap gap-x-2 text-xs text-muted sm:col-start-auto sm:row-start-auto sm:flex-col">
                    <span>{PLATFORM_VI[i.platform]}</span>
                    <span><strong className="text-sm font-bold tabular-nums text-slate-950 dark:text-white">{i.count}</strong> sản phẩm</span>
                  </div>
                  {i.topRevenue > 0 && (
                    <div className="col-start-2 row-start-3 text-xs sm:col-start-4 sm:row-start-1 sm:text-right">
                      <span className="text-muted sm:block">Top 1 </span>
                      <span className="font-bold tabular-nums">{usd(i.topRevenue)}/tháng</span>
                    </div>
                  )}
                  <span aria-hidden="true" className="col-start-3 row-start-1 text-right text-muted group-hover:text-foreground sm:col-start-5">→</span>
                </Link>
              </li>
            ))}
          </ol>
        ) : <p role="status" className="mt-4 border-y border-border py-4 text-sm text-muted">Không có ý tưởng khớp.</p>}
        {shownIdeas.length > featuredNicheCount && (
          <button
            type="button"
            aria-expanded={showAllIdeas}
            aria-controls="danh-sach-ngach"
            onClick={() => setShowAllIdeas((current) => !current)}
            className="mx-auto mt-4 flex min-h-11 cursor-pointer items-center rounded-lg border border-input bg-card px-4 text-sm font-semibold text-foreground hover:bg-hover focus-visible:outline-2 focus-visible:outline-offset-2"
          >
            {showAllIdeas ? "Thu gọn" : `Xem thêm ${shownIdeas.length - featuredNicheCount} ngách`}
          </button>
        )}
      </section>

      <section id="top-san-pham" className="mt-14 scroll-mt-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-bold">So sánh sản phẩm</h2>
          <div className="flex flex-wrap gap-2 text-xs">
            {(["all", "app", "saas"] as const).map((k) => (
              <button key={k} type="button" aria-pressed={kind === k} onClick={() => setKind(k)} className={`min-h-11 rounded-md border px-3 transition active:scale-95 ${kind === k ? "btn-primary border-foreground bg-foreground text-background dark:border-transparent" : "border-input bg-card hover:border-foreground/40"}`}>
                {k === "all" ? "Tất cả" : k === "app" ? "App" : "SaaS"}
              </button>
            ))}
            <select value={sort} onChange={(e) => setSort(e.target.value as Sort)} className="min-h-11 rounded-md border border-input bg-background px-2" aria-label="Sắp xếp sản phẩm">
              <option value="revenue">Theo doanh thu</option>
              <option value="traffic">Theo lượt truy cập</option>
            </select>
          </div>
        </div>
        <div className="mt-4">
          <p role="status" className="mb-3 text-sm text-muted">{shownProducts.length} sản phẩm</p>
          {shownProducts.length ? <ProductTable products={shownProducts} from="/" showIdea /> : (
            <div className="rounded-xl border border-border bg-card p-5">
              <p className="text-sm text-muted">Không có sản phẩm phù hợp. Thử tên ngắn hơn hoặc bỏ bộ lọc loại.</p>
              <button type="button" onClick={resetSearch} className="mt-2 min-h-11 rounded-lg border border-input px-3 text-sm font-semibold hover:bg-hover">Đặt lại tìm kiếm</button>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
