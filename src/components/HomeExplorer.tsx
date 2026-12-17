"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import type { Idea } from "@/lib/schema";
import type { ProductWithIdea } from "@/lib/content";
import { PLATFORM_VI, monthlyRevenue, monthlyVisits, usd } from "@/lib/format";
import { NicheIcon } from "./NicheIcon";
import { ProductTable } from "./ProductTable";

type IdeaCard = Pick<Idea, "slug" | "title" | "tagline" | "platform" | "keywords"> & {
  topRevenue: number;
  count: number;
  hasReport: boolean;
};
type Sort = "revenue" | "traffic";
const featuredNicheCount = 6;
const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d");

export function HomeExplorer({ ideas, products }: { ideas: IdeaCard[]; products: ProductWithIdea[] }) {
  const [q, setQ] = useState("");
  const [kind, setKind] = useState<"all" | "app" | "saas">("all");
  const [sort, setSort] = useState<Sort>("revenue");
  const [showAllIdeas, setShowAllIdeas] = useState(false);
  const nq = norm(q.trim());
  const resetSearch = () => {
    setQ("");
    setKind("all");
  };

  const shownIdeas = useMemo(
    () =>
      ideas
        .filter((i) => !nq || norm([i.title, i.tagline, ...i.keywords.store, ...i.keywords.google].join(" ")).includes(nq))
        .sort((a, b) => b.topRevenue - a.topRevenue || a.title.localeCompare(b.title, "vi")),
    [ideas, nq],
  );
  const visibleIdeas = showAllIdeas || nq ? shownIdeas : shownIdeas.slice(0, featuredNicheCount);
  const hasVisitCounts = products.some((product) => monthlyVisits(product) !== null);
  const shownProducts = useMemo(() => {
    const list = products.filter(
      (p) => (kind === "all" || p.kind === kind) && (!nq || norm([p.name, p.tagline, p.idea.title].join(" ")).includes(nq)),
    );
    const val = (p: ProductWithIdea) =>
      sort === "revenue" ? monthlyRevenue(p) ?? -1 : monthlyVisits(p) ?? (p.trafficReference ? -1 : -2);
    return [...list].sort((a, b) => val(b) - val(a));
  }, [products, kind, sort, nq]);

  return (
    <>
      <div className="mx-auto mt-6 max-w-2xl">
        <div className="flex items-center gap-3 rounded-xl border border-input bg-card px-4 transition-[border-color,box-shadow] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] focus-within:border-accent focus-within:ring-[3px] focus-within:ring-accent/15">
          <svg
            aria-hidden="true"
            viewBox="0 0 20 20"
            className="size-4 shrink-0 text-muted"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="9" cy="9" r="5.5" />
            <path d="m13.5 13.5 3.5 3.5" />
          </svg>
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Tìm ngách hoặc sản phẩm (ví dụ: calo, chatbot, Postiz)"
            className="min-h-12 w-full bg-transparent text-base outline-none placeholder:text-muted"
            aria-label="Tìm ngách hoặc sản phẩm"
          />
          {q && (
            <button
              type="button"
              onClick={() => setQ("")}
              className="min-h-11 shrink-0 cursor-pointer rounded-md px-2.5 text-sm font-medium text-muted transition-colors duration-200 hover:bg-hover hover:text-foreground"
            >
              Xóa
            </button>
          )}
        </div>
      </div>

      <section id="y-tuong" className="mt-10 scroll-mt-20">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2">
          <h2 className="text-xl font-bold tracking-[-0.02em] text-foreground">Khám phá ngách</h2>
          <Link
            href="/bat-dau"
            className="inline-flex min-h-11 items-center text-sm font-semibold text-accent transition-colors duration-200 hover:text-accent-hover hover:underline hover:underline-offset-4"
          >
            Mới vào? Xem quy trình 5 bước →
          </Link>
        </div>
        {shownIdeas.length ? (
          <ol id="danh-sach-ngach" className="mt-3 divide-y divide-border border-y border-border">
            {visibleIdeas.map((i, n) => (
              <li key={i.slug}>
                <Link
                  href={`/y-tuong/${i.slug}`}
                  className="group grid grid-cols-[1.5rem_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2 px-1 py-4 transition-colors duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent sm:grid-cols-[1.75rem_minmax(0,1fr)_8.5rem_9.5rem_1.5rem] sm:gap-x-5 sm:px-3"
                >
                  <span
                    aria-hidden="true"
                    className={`text-center text-sm font-semibold tabular-nums ${n < 3 ? "text-accent" : "text-muted"}`}
                  >
                    {n + 1}
                  </span>
                  <div className="flex min-w-0 items-center gap-3.5">
                    <NicheIcon slug={i.slug} />
                    <div className="min-w-0">
                      <div className="text-base font-semibold text-foreground group-hover:text-accent">{i.title}</div>
                      <p className="mt-0.5 line-clamp-2 text-sm text-muted">{i.tagline}</p>
                    </div>
                  </div>
                  <div className="col-start-2 row-start-2 flex flex-wrap gap-x-3 text-sm text-muted sm:col-start-auto sm:row-start-auto sm:flex-col">
                    <span>{PLATFORM_VI[i.platform]}</span>
                    <span>
                      <strong className="font-semibold tabular-nums text-foreground">{i.count}</strong> sản phẩm
                    </span>
                  </div>
                  {i.topRevenue > 0 ? (
                    <div className="col-start-2 row-start-3 text-sm sm:col-start-4 sm:row-start-1 sm:text-right">
                      <span className="text-muted sm:block">Top 1</span>
                      <span className="text-base font-bold tabular-nums text-foreground">{usd(i.topRevenue)}/tháng</span>
                    </div>
                  ) : (
                    <div className="hidden sm:block sm:text-right text-sm text-muted">Chưa công bố</div>
                  )}
                  <span
                    aria-hidden="true"
                    className="col-start-3 row-start-1 text-right text-base text-muted transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0.5 group-hover:text-accent sm:col-start-5"
                  >
                    →
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        ) : (
          <p role="status" className="mt-3 border-y border-border py-5 text-base text-muted">
            Không có ngách phù hợp với từ khóa này.
          </p>
        )}
        {!nq && shownIdeas.length > featuredNicheCount && (
          <button
            type="button"
            aria-expanded={showAllIdeas}
            aria-controls="danh-sach-ngach"
            onClick={() => setShowAllIdeas((current) => !current)}
            className="mx-auto mt-5 flex min-h-11 cursor-pointer items-center rounded-lg border border-input bg-card px-5 text-sm font-semibold text-foreground transition-[background-color,border-color] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-foreground/30 hover:bg-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            {showAllIdeas ? "Thu gọn danh sách" : `Xem thêm ${shownIdeas.length - featuredNicheCount} ngách`}
          </button>
        )}
      </section>

      <section id="top-san-pham" className="mt-16 scroll-mt-20">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold tracking-[-0.02em] text-foreground">So sánh sản phẩm</h2>
            <p role="status" className="mt-1 text-sm text-muted">
              {shownProducts.length} sản phẩm đang hiển thị
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <div
              role="radiogroup"
              aria-label="Lọc theo loại sản phẩm"
              className="inline-flex rounded-lg bg-surface-subtle p-1 text-sm"
            >
              {(["all", "app", "saas"] as const).map((k) => {
                const selected = kind === k;
                return (
                  <button
                    key={k}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => setKind(k)}
                    className={`min-h-9 cursor-pointer rounded-md px-3.5 font-medium transition-[color,background-color,box-shadow] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                      selected
                        ? "bg-card font-semibold text-foreground shadow-xs"
                        : "text-muted hover:text-foreground"
                    }`}
                  >
                    {k === "all" ? "Tất cả" : k === "app" ? "App" : "SaaS"}
                  </button>
                );
              })}
            </div>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as Sort)}
              className="min-h-11 cursor-pointer rounded-lg border border-input bg-card px-3 text-sm font-medium text-foreground transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              aria-label="Sắp xếp sản phẩm"
            >
              <option value="revenue">Sắp xếp: Doanh thu</option>
              <option value="traffic">
                {hasVisitCounts ? "Sắp xếp: Lượt truy cập" : "Sắp xếp: Có nguồn lượt truy cập"}
              </option>
            </select>
          </div>
        </div>
        <div className="mt-5">
          {shownProducts.length ? (
            <ProductTable products={shownProducts} from="/" showIdea />
          ) : (
            <div className="border-y border-border py-6">
              <p className="text-base text-muted">
                Không có sản phẩm phù hợp. Thử tên ngắn hơn hoặc bỏ bộ lọc loại.
              </p>
              <button
                type="button"
                onClick={resetSearch}
                className="mt-3 min-h-11 cursor-pointer rounded-lg border border-input bg-card px-4 text-sm font-semibold text-foreground transition-colors duration-200 hover:bg-hover"
              >
                Đặt lại tìm kiếm
              </button>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
