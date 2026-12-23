"use client";

import Link from "next/link";
import { useId, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import type { Idea } from "@/lib/schema";
import type { ProductWithIdea } from "@/lib/content";
import { PLATFORM_VI, monthlyVisits } from "@/lib/format";
import { revenueComparableUsd } from "@/lib/product-metrics";
import { CatalogSearch, matchesSearch, normalizeSearch } from "./CatalogSearch";
import { CatalogActions, CatalogComparison, useCatalogWorkspace } from "./CatalogWorkspace";
import { NicheIcon } from "./NicheIcon";
import { ProductIcon } from "./ProductIcon";
import { ProductTable } from "./ProductTable";

type IdeaCard = Pick<Idea, "slug" | "title" | "tagline" | "platform" | "keywords"> & {
  count: number;
  hasReport: boolean;
};

const tabs = { discover: "Khám phá", niches: "Ngách", products: "Sản phẩm", saved: "Đã lưu" } as const;
type Tab = keyof typeof tabs;
const legacyTabs = { "#y-tuong": "niches", "#top-san-pham": "products" } as const;
const previewCount = 6;
const controlClass =
  "h-9 rounded-lg border border-border-strong bg-card px-2.5 text-[13px] font-medium text-foreground transition-colors duration-150 hover:bg-hover focus-visible:outline-2 focus-visible:outline-accent";
const compareNames = (a: string, b: string) => a.localeCompare(b, "vi", { numeric: true });

function readTab(params: URLSearchParams, hash: string): Tab {
  const legacy = legacyTabs[hash as keyof typeof legacyTabs];
  const tab = params.get("tab");
  return legacy ?? (tab && Object.hasOwn(tabs, tab) ? (tab as Tab) : "discover");
}

function getCatalogLocation() {
  return window.location.search + window.location.hash;
}

function subscribeTab(update: () => void) {
  function onClick(event: MouseEvent) {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target instanceof Element ? event.target.closest("a") : null;
    if (!link || link.origin !== location.origin || link.pathname !== location.pathname || link.target || link.hasAttribute("download") || link.closest("#catalog")) return;
    const tab = new URLSearchParams(link.search).get("tab");
    const legacy = legacyTabs[link.hash as keyof typeof legacyTabs];
    const isHome = link.pathname === "/" && !link.search && !link.hash;
    if (!isHome && !legacy && (!tab || !Object.hasOwn(tabs, tab))) return;

    event.preventDefault();
    if (link.href !== location.href) window.history.pushState(null, "", link.href);
    window.dispatchEvent(new Event("catalog-location"));
    requestAnimationFrame(() => document.getElementById(legacy ? link.hash.slice(1) : "catalog")?.scrollIntoView());
  }
  window.addEventListener("popstate", update);
  window.addEventListener("catalog-location", update);
  window.addEventListener("hashchange", update);
  document.addEventListener("click", onClick, true);
  return () => {
    window.removeEventListener("popstate", update);
    window.removeEventListener("catalog-location", update);
    window.removeEventListener("hashchange", update);
    document.removeEventListener("click", onClick, true);
  };
}

function Filter({ label, value, onChange, className = "", children }: {
  label: string; value: string; onChange: (value: string) => void; className?: string; children: ReactNode;
}) {
  return (
    <select aria-label={label} value={value} onChange={(event) => onChange(event.target.value)} className={`${controlClass} ${className}`}>
      {children}
    </select>
  );
}

export function HomeExplorer({ ideas, products, initialSearch, guides }: {
  ideas: IdeaCard[];
  products: ProductWithIdea[];
  initialSearch: string;
  guides: { title: string; href: string }[];
}) {
  const catalogLocation = useSyncExternalStore(subscribeTab, getCatalogLocation, () => initialSearch);
  const url = new URL(`/${catalogLocation}`, "https://catalog.local");
  const params = url.searchParams;
  const tab = readTab(params, url.hash);
  const workspace = useCatalogWorkspace();
  const filterDialog = useRef<HTMLDialogElement>(null);
  const filterDialogTitle = useId();
  const isProductView = tab === "products" || tab === "discover";
  const query = params.get("q") ?? "";
  const platform = params.get("platform") ?? "";
  const report = params.get("report") ?? "";
  const niche = params.get("niche") ?? "";
  const kind = params.get("kind") ?? "";
  const data = params.get("data") ?? "";
  const sort = params.get("sort") ?? "signal";
  const view = params.get("view") === "cards" ? "cards" : "table";

  const [pageState, setPageState] = useState<{ key: string; page: number }>({ key: "", page: 1 });
  const [pageSize, setPageSize] = useState<number>(25);

  function updateParam(key: string, value: string, replace = false) {
    const next = new URL(window.location.href);
    if (key === "tab" || legacyTabs[next.hash as keyof typeof legacyTabs]) {
      next.hash = "";
      if (tab !== "discover") next.searchParams.set("tab", tab);
    }
    if (value) next.searchParams.set(key, value);
    else next.searchParams.delete(key);
    if (next.href === window.location.href) return;
    if (replace) window.history.replaceState(null, "", next);
    else window.history.pushState(null, "", next);
    window.dispatchEvent(new Event("catalog-location"));
  }

  const search = normalizeSearch(query);
  const orderedIdeas = [...ideas].sort((a, b) => compareNames(a.title, b.title));
  const orderedProducts = [...products].sort((a, b) => compareNames(a.name, b.name));
  const matchingIdeas = orderedIdeas.filter((idea) => matchesSearch(search, idea.title, idea.tagline, ...idea.keywords.store, ...idea.keywords.google));
  const matchingProducts = orderedProducts.filter((product) => matchesSearch(search, product.name, product.tagline, product.idea.title, product.developer ?? ""));
  const reportNiches = new Set(ideas.filter((idea) => idea.hasReport).map((idea) => idea.slug));
  const hasRevenue = (product: ProductWithIdea) => Boolean(product.revenue || product.revenueAllTime || product.revenueObservations?.length || product.revenueDetails?.length);
  const hasTraffic = (product: ProductWithIdea) => product.traffic?.unit === "visits";
  const hasStore = (product: ProductWithIdea) => Boolean(product.storeUrls.appStore || product.storeUrls.googlePlay);
  const revenueNiches = new Set(products.filter(hasRevenue).map((product) => product.idea.slug));
  const trafficNiches = new Set(products.filter(hasTraffic).map((product) => product.idea.slug));
  const matchesData = (revenue: boolean, traffic: boolean) => data === "revenue" ? revenue : data === "traffic" ? traffic : data === "none" ? !revenue && !traffic : true;
  const shownIdeas = matchingIdeas.filter((idea) =>
    (tab !== "saved" || workspace.savedNiches.includes(idea.slug))
    && (tab !== "niches" || (
      (!platform || idea.platform === platform || idea.platform === "both")
      && (!report || idea.hasReport === (report === "available"))
      && matchesData(revenueNiches.has(idea.slug), trafficNiches.has(idea.slug))
    )),
  );
  const shownProducts = matchingProducts.filter((product) =>
    (tab !== "saved" || workspace.savedProducts.includes(product.slug))
    && (!isProductView || (
      (!niche || product.idea.slug === niche)
      && (!kind || product.kind === kind)
      && (!report || reportNiches.has(product.idea.slug) === (report === "available"))
      && matchesData(hasRevenue(product), hasTraffic(product))
    )),
  );
  const canSortRevenue = shownProducts.filter((product) => revenueComparableUsd(product) !== null).length >= 2;
  const canSortTraffic = shownProducts.filter((product) => monthlyVisits(product) !== null).length >= 2;
  const validSort = sort === "name" || (sort === "revenue" && canSortRevenue) || (sort === "traffic" && canSortTraffic) ? sort : "signal";

  if (isProductView) {
    if (validSort === "signal") {
      const signalScore = (product: ProductWithIdea) =>
        (hasRevenue(product) ? 4 : 0) + (hasTraffic(product) ? 2 : 0) + (hasStore(product) ? 1 : 0);
      shownProducts.sort((a, b) => {
        const diff = signalScore(b) - signalScore(a);
        if (diff !== 0) return diff;
        const visitsDiff = (monthlyVisits(b) ?? -1) - (monthlyVisits(a) ?? -1);
        if (visitsDiff !== 0) return visitsDiff;
        return compareNames(a.name, b.name);
      });
    } else if (validSort !== "name") {
      const sortValue = validSort === "traffic" ? monthlyVisits : revenueComparableUsd;
      shownProducts.sort((a, b) => {
        const diff = (sortValue(b) ?? -1) - (sortValue(a) ?? -1);
        return diff !== 0 ? diff : compareNames(a.name, b.name);
      });
    }
  }

  const filterKey = `${tab}|${query}|${niche}|${kind}|${data}|${report}|${validSort}|${pageSize}`;
  const currentPage = pageState.key === filterKey ? pageState.page : 1;
  const effectivePageSize = pageSize === 0 ? Math.max(shownProducts.length, 1) : pageSize;
  const totalPages = Math.max(1, Math.ceil(shownProducts.length / effectivePageSize));
  const safePage = Math.min(currentPage, totalPages);
  const visibleProducts = isProductView
    ? shownProducts.slice((safePage - 1) * effectivePageSize, safePage * effectivePageSize)
    : shownProducts;

  const isPreview = tab === "discover" && !search;
  const visibleIdeas = isPreview ? shownIdeas.slice(0, previewCount) : shownIdeas;
  const savedCount = workspace.savedNiches.length + workspace.savedProducts.length;

  const comparedProducts = workspace.compared.flatMap((slug) => {
    const product = products.find((item) => item.slug === slug);
    return product ? [product] : [];
  });

  const revenueProductCount = products.filter(hasRevenue).length;
  const trafficProductCount = products.filter(hasTraffic).length;

  function setPage(next: number) {
    setPageState({ key: filterKey, page: Math.max(1, Math.min(next, totalPages)) });
    document.getElementById("top-san-pham")?.scrollIntoView({ behavior: "smooth" });
  }

  function clearFilters() {
    const next = new URL(window.location.href);
    for (const key of ["q", "kind", "niche", "data", "report", "sort", "platform"]) next.searchParams.delete(key);
    if (next.href === window.location.href) return;
    window.history.pushState(null, "", next.href);
    window.dispatchEvent(new Event("catalog-location"));
  }

  function reportFilter(fullWidth = false) {
    return (
      <Filter label="Lọc theo báo cáo thị trường VN" value={report} onChange={(value) => updateParam("report", value)} className={fullWidth ? "w-full" : ""}>
        <option value="">Báo cáo thị trường VN</option>
        <option value="available">Có báo cáo thị trường VN</option>
        <option value="unavailable">Chưa có báo cáo</option>
      </Filter>
    );
  }

  function dataFilter(fullWidth = false) {
    return (
      <Filter label="Lọc theo dữ liệu" value={data} onChange={(value) => updateParam("data", value)} className={fullWidth ? "w-full" : ""}>
        <option value="">Tất cả dữ liệu</option>
        <option value="revenue">Có Revenue</option>
        {trafficNiches.size > 0 && <option value="traffic">Có lượt truy cập</option>}
        <option value="none">Chưa có số liệu</option>
      </Filter>
    );
  }

  const advancedCount = [niche, data, report, validSort !== "signal"].filter(Boolean).length;
  const hasActiveFilters = Boolean(query || niche || kind || data || report || validSort !== "signal");

  function nicheFilter(fullWidth = false) {
    return (
      <Filter label="Lọc sản phẩm theo ngách" value={niche} onChange={(value) => updateParam("niche", value)} className={fullWidth ? "w-full" : "max-w-[11rem]"}>
        <option value="">Tất cả ngách</option>
        {orderedIdeas.map((idea) => <option key={idea.slug} value={idea.slug}>{idea.title}</option>)}
      </Filter>
    );
  }

  function sortFilter(fullWidth = false) {
    return (
      <Filter label="Sắp xếp sản phẩm" value={validSort} onChange={(value) => updateParam("sort", value === "signal" ? "" : value)} className={fullWidth ? "w-full" : ""}>
        <option value="signal">Đủ dữ liệu nhất</option>
        {canSortRevenue && <option value="revenue">Revenue</option>}
        {canSortTraffic && <option value="traffic">Lượt truy cập tháng</option>}
        <option value="name">Tên A–Z</option>
      </Filter>
    );
  }

  return (
    <>
      <section className="px-4 py-8 sm:px-8 lg:px-12 lg:py-14">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-end lg:gap-12">
          <div className="min-w-0">
            <p className="oa-label">Thư viện App &amp; SaaS · Có nguồn đối chiếu</p>
            <h1 className="mt-3 text-[clamp(2rem,4.1vw,3.1rem)] font-bold leading-[1.08] tracking-[-0.035em] text-foreground">
              Khám phá ý tưởng từ những sản phẩm thật.
            </h1>
            <p className="mt-3.5 max-w-[54ch] text-[15px] leading-relaxed text-foreground/80">
              Danh mục sản phẩm kèm Revenue công bố, lượt truy cập có nguồn và báo cáo thị trường Việt Nam dành cho Indie Hacker &amp; Vibe Coder.
            </p>
            <p className="mt-3 font-mono text-[12.5px] text-muted">
              {products.length} sản phẩm · {revenueProductCount} có Revenue · {ideas.length} ngách · {reportNiches.size} báo cáo thị trường VN
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              <a
                href="#top-san-pham"
                className="inline-flex h-10 items-center gap-1.5 rounded-[10px] bg-primary px-4 text-[13.5px] font-semibold text-primary-foreground transition-colors duration-150 hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                Khám phá danh mục <span aria-hidden="true">→</span>
              </a>
              <Link
                href="/top"
                className="inline-flex h-10 items-center rounded-[10px] border border-border-strong bg-card px-4 text-[13.5px] font-medium text-foreground transition-colors duration-150 hover:bg-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                Bảng xếp hạng
              </Link>
              <Link
                href="/bat-dau"
                className="inline-flex h-10 items-center rounded-[10px] border border-border-strong bg-card px-4 text-[13.5px] font-medium text-foreground transition-colors duration-150 hover:bg-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                Lộ trình bắt đầu
              </Link>
            </div>
            <CatalogSearch
              query={query}
              onChange={(value) => updateParam("q", value, true)}
              niches={search ? matchingIdeas.slice(0, 5).map((idea) => ({ title: idea.title, subtitle: idea.tagline, href: `/y-tuong/${idea.slug}` })) : []}
              products={search ? matchingProducts.slice(0, 5).map((product) => ({
                title: product.name, subtitle: product.idea.title, href: `/y-tuong/${product.idea.slug}#san-pham-${product.slug}`,
              })) : []}
            />
          </div>

          <div
            aria-label="Thống kê nhanh"
            className="grid grid-cols-2 gap-px overflow-hidden rounded-[14px] border border-border bg-border"
          >
            <Link href="/#top-san-pham" className="group bg-card p-4 transition-colors hover:bg-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent">
              <div className="oa-label">Sản phẩm</div>
              <div className="mt-1.5 font-mono text-2xl font-semibold tabular-nums tracking-[-0.02em] text-foreground">{products.length}</div>
              <div className="mt-0.5 text-xs text-muted">Trong {ideas.length} ngách</div>
            </Link>
            <Link href="/?data=revenue#top-san-pham" className="group bg-card p-4 transition-colors hover:bg-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent">
              <div className="oa-label">Có Revenue</div>
              <div className="mt-1.5 flex items-baseline gap-2">
                <span className="font-mono text-2xl font-semibold tabular-nums tracking-[-0.02em] text-foreground">{revenueProductCount}</span>
                <span className="rounded-[5px] border border-good-border bg-good-bg px-1.5 py-0.5 font-mono text-[10px] font-semibold text-good">
                  có nguồn
                </span>
              </div>
              <div className="mt-0.5 text-xs text-muted">Kèm nguồn công bố</div>
            </Link>
            <Link href={trafficProductCount > 0 ? "/?data=traffic#top-san-pham" : "/#top-san-pham"} className="group bg-card p-4 transition-colors hover:bg-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent">
              <div className="oa-label">Có truy cập</div>
              <div className="mt-1.5 font-mono text-2xl font-semibold tabular-nums tracking-[-0.02em] text-foreground">{trafficProductCount}</div>
              <div className="mt-0.5 text-xs text-muted">Số liệu theo tháng</div>
            </Link>
            <Link href="/?tab=niches&report=available#y-tuong" className="group bg-card p-4 transition-colors hover:bg-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent">
              <div className="oa-label">Báo cáo thị trường VN</div>
              <div className="mt-1.5 font-mono text-2xl font-semibold tabular-nums tracking-[-0.02em] text-foreground">
                {reportNiches.size}
                <span className="text-sm font-normal text-muted">/{ideas.length}</span>
              </div>
              <div className="mt-0.5 text-xs text-accent group-hover:underline">Xem ngách →</div>
            </Link>
          </div>
        </div>
      </section>

      <div id="catalog" className="scroll-mt-16">
        {tab === "saved" && !savedCount && (
          <section className="oa-band px-4 py-10 sm:px-8 lg:px-12">
            <p className="text-sm text-muted">Lưu ngách và sản phẩm để xem lại tại đây.</p>
          </section>
        )}

        {(tab !== "niches" && (tab !== "saved" || savedCount > 0)) && (
          <section id="top-san-pham" className="oa-band scroll-mt-16 px-4 py-7 sm:px-8 lg:px-12 lg:py-10" aria-labelledby="catalog-products">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div className="flex flex-wrap items-baseline gap-2.5">
                <h2 id="catalog-products" className="text-lg font-bold tracking-[-0.02em] text-foreground">
                  Danh sách sản phẩm
                </h2>
                <span className="rounded-[6px] border border-border bg-surface-subtle px-2 py-0.5 font-mono text-xs tabular-nums text-muted" role="status">
                  {shownProducts.length} sản phẩm
                </span>
              </div>
              {hasActiveFilters && (
                <button type="button" onClick={clearFilters} className="cursor-pointer text-[13px] font-medium text-accent hover:underline">
                  Xóa bộ lọc
                </button>
              )}
            </div>

            {isProductView && (
              <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-b border-border pb-4">
                <div className="flex flex-wrap items-center gap-2">
                  <div role="group" aria-label="Lọc theo loại sản phẩm" className="inline-flex rounded-lg border border-border bg-surface-subtle p-0.5">
                    {([["", "Tất cả"], ["saas", "SaaS"], ["app", "App"]] as const).map(([value, label]) => (
                      <button
                        key={label}
                        type="button"
                        aria-pressed={kind === value}
                        onClick={() => updateParam("kind", value)}
                        className="h-8 cursor-pointer rounded-[6px] px-2.5 text-[13px] font-medium text-muted transition-colors hover:text-foreground aria-pressed:bg-card aria-pressed:font-semibold aria-pressed:text-foreground"
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                  <div className="hidden min-w-0 items-center gap-2 lg:flex">
                    {nicheFilter()}
                    {dataFilter()}
                    {reportFilter()}
                    {sortFilter()}
                  </div>
                  <button type="button" aria-haspopup="dialog" onClick={() => filterDialog.current?.showModal()} className={`${controlClass} lg:hidden`}>
                    Bộ lọc{advancedCount ? ` (${advancedCount})` : ""}
                  </button>
                  <dialog ref={filterDialog} aria-labelledby={filterDialogTitle} className="fixed inset-x-0 bottom-0 top-auto m-0 max-h-[85dvh] w-full max-w-none overflow-y-auto rounded-t-2xl border border-border-strong bg-card p-5 text-foreground backdrop:bg-black/50 md:inset-0 md:m-auto md:h-fit md:max-w-md md:rounded-[14px]">
                    <div className="flex items-center justify-between gap-3">
                      <h3 id={filterDialogTitle} className="text-base font-bold">Bộ lọc và sắp xếp</h3>
                      <form method="dialog"><button className={controlClass}>Đóng</button></form>
                    </div>
                    <div className="mt-4 grid gap-2.5">
                      {nicheFilter(true)}
                      {dataFilter(true)}
                      {reportFilter(true)}
                      {sortFilter(true)}
                    </div>
                  </dialog>
                </div>

                <div role="group" aria-label="Kiểu hiển thị" className="hidden gap-0.5 rounded-lg border border-border bg-surface-subtle p-0.5 lg:inline-flex">
                  {(["table", "cards"] as const).map((option) => (
                    <button
                      key={option}
                      type="button"
                      aria-pressed={view === option}
                      onClick={() => updateParam("view", option === "table" ? "" : option)}
                      className="h-8 cursor-pointer rounded-[6px] px-2.5 text-[13px] font-medium text-muted transition-colors hover:text-foreground aria-pressed:bg-card aria-pressed:font-semibold aria-pressed:text-foreground"
                    >
                      {option === "cards" ? "Thẻ" : "Bảng"}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-4">
              {visibleProducts.length ? (
                <>
                  <ProductTable
                    products={visibleProducts}
                    from="/"
                    showIdea
                    reportNiches={[...reportNiches]}
                    view={isProductView ? view : "cards"}
                    renderActions={(product, { compact }) => (
                      <CatalogActions
                        slug={product.slug}
                        label={product.name}
                        saved={workspace.savedProducts.includes(product.slug)}
                        onSave={workspace.toggleProduct}
                        compared={workspace.compared.includes(product.slug)}
                        onCompare={workspace.toggleCompare}
                        compareFull={workspace.compared.length >= 3}
                        compact={compact}
                      />
                    )}
                  />
                  {isProductView && shownProducts.length > 25 && (
                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 pt-1 text-[13px] text-muted">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs tabular-nums">
                          Hiển thị {(safePage - 1) * effectivePageSize + 1}–{Math.min(safePage * effectivePageSize, shownProducts.length)} / {shownProducts.length}
                        </span>
                        <div className="inline-flex rounded-lg border border-border bg-surface-subtle p-0.5">
                          {([25, 50, 0] as const).map((size) => (
                            <button
                              key={size}
                              type="button"
                              aria-pressed={pageSize === size}
                              onClick={() => { setPageSize(size); setPageState({ key: filterKey, page: 1 }); }}
                              className="h-7 cursor-pointer rounded-[5px] px-2 font-mono text-xs text-muted transition-colors hover:text-foreground aria-pressed:bg-card aria-pressed:font-semibold aria-pressed:text-foreground"
                            >
                              {size === 0 ? "Tất cả" : size}
                            </button>
                          ))}
                        </div>
                      </div>
                      {totalPages > 1 && (
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={safePage <= 1}
                            onClick={() => setPage(safePage - 1)}
                            className="h-8 cursor-pointer rounded-lg border border-border-strong bg-card px-3 text-xs font-medium text-foreground transition-colors hover:bg-hover disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            ← Trước
                          </button>
                          <span className="px-2 font-mono text-xs tabular-nums text-muted">
                            {safePage} / {totalPages}
                          </span>
                          <button
                            type="button"
                            disabled={safePage >= totalPages}
                            onClick={() => setPage(safePage + 1)}
                            className="h-8 cursor-pointer rounded-lg border border-border-strong bg-card px-3 text-xs font-medium text-foreground transition-colors hover:bg-hover disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            Sau →
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </>
              ) : (
                <div className="rounded-[14px] border border-border bg-card px-6 py-10 text-center">
                  <p className="text-sm text-muted">Không có sản phẩm phù hợp với bộ lọc hiện tại.</p>
                  {hasActiveFilters && (
                    <button type="button" onClick={clearFilters} className="mt-3 cursor-pointer text-[13px] font-semibold text-accent hover:underline">
                      Xóa tất cả bộ lọc
                    </button>
                  )}
                </div>
              )}
            </div>
          </section>
        )}

        {(tab !== "products" && (tab !== "saved" || savedCount > 0)) && (
          <section id="y-tuong" className="oa-band scroll-mt-16 px-4 py-8 sm:px-8 lg:px-12 lg:py-12" aria-labelledby="catalog-niches">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="oa-label">Khám phá theo thị trường</p>
                <div className="mt-1 flex flex-wrap items-baseline gap-2.5">
                  <h2 id="catalog-niches" className="text-lg font-bold tracking-[-0.02em] text-foreground">Khám phá theo ngách</h2>
                  <span className="font-mono text-xs tabular-nums text-muted" role="status">
                    {visibleIdeas.length}{isPreview ? ` / ${shownIdeas.length}` : ""} ngách
                  </span>
                </div>
              </div>
              {tab === "niches" ? (
                <div className="flex flex-wrap gap-2">
                  <Filter label="Lọc theo nền tảng" value={platform} onChange={(value) => updateParam("platform", value)}>
                    <option value="">Nền tảng</option>
                    {Object.entries(PLATFORM_VI).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                  </Filter>
                  {dataFilter()}
                  {reportFilter()}
                </div>
              ) : tab === "discover" && shownIdeas.length > previewCount && !search ? (
                <Link href="/?tab=niches#y-tuong" className="text-[13.5px] font-semibold text-accent hover:underline">
                  Xem tất cả {shownIdeas.length} ngách →
                </Link>
              ) : null}
            </div>
            {visibleIdeas.length ? (
              <ul className="mt-5 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
                {visibleIdeas.map((idea) => (
                  <li key={idea.slug} className="flex min-w-0 flex-col rounded-[14px] border border-border bg-card transition-colors duration-150 hover:border-border-strong">
                    <Link href={`/y-tuong/${idea.slug}`} className="group flex flex-1 items-start gap-3 p-4 focus-visible:outline-2 focus-visible:outline-accent">
                      <NicheIcon slug={idea.slug} />
                      <div className="min-w-0 flex-1">
                        <h3 className="text-[14.5px] font-semibold leading-snug text-foreground transition-colors group-hover:text-accent">
                          {idea.title}
                        </h3>
                        <p className="mt-1 line-clamp-2 text-[13px] leading-relaxed text-muted">{idea.tagline}</p>
                      </div>
                    </Link>
                    <div className="flex items-center justify-between gap-2 border-t border-border/70 px-4 py-2.5">
                      <div className="flex min-w-0 items-center gap-2">
                        <div className="flex shrink-0 -space-x-1">
                          {products.filter((product) => product.idea.slug === idea.slug).slice(0, 3).map((product) => (
                            <ProductIcon key={product.slug} src={product.iconPath} name={product.name} size={22} />
                          ))}
                        </div>
                        <span className="truncate font-mono text-[11.5px] text-muted">
                          {idea.count} sp · {PLATFORM_VI[idea.platform]}
                        </span>
                        {idea.hasReport && (
                          <span className="shrink-0 rounded-[5px] border border-good-border bg-good-bg px-1.5 py-0.5 font-mono text-[10px] font-medium text-good">
                            Báo cáo thị trường VN
                          </span>
                        )}
                      </div>
                      <CatalogActions slug={idea.slug} label={idea.title} saved={workspace.savedNiches.includes(idea.slug)} onSave={workspace.toggleNiche} compact />
                    </div>
                  </li>
                ))}
              </ul>
            ) : <p className="py-5 text-sm text-muted">Không có ngách phù hợp.</p>}
          </section>
        )}

        {tab === "discover" && (
          <section className="oa-band px-4 py-8 sm:px-8 lg:px-12 lg:py-12">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="oa-label">Tài liệu thực hành</p>
                <h2 className="mt-1 text-lg font-bold tracking-[-0.02em] text-foreground">Cẩm nang dành cho Vibe Coder</h2>
              </div>
              <Link href="/cam-nang" className="text-[13.5px] font-semibold text-accent hover:underline">Xem toàn bộ cẩm nang →</Link>
            </div>
            <ul className="mt-5 grid gap-3.5 md:grid-cols-3">
              {guides.map(({ title, href }, index) => (
                <li key={href}>
                  <Link href={href} className="group flex h-full flex-col justify-between gap-4 rounded-[14px] border border-border bg-card p-4 transition-colors duration-150 hover:border-border-strong hover:bg-hover">
                    <span className="oa-label">Hướng dẫn 0{index + 1}</span>
                    <div className="flex items-end justify-between gap-3">
                      <span className="text-[14.5px] font-semibold leading-snug text-foreground group-hover:text-accent">{title}</span>
                      <span aria-hidden="true" className="shrink-0 font-mono text-sm text-muted transition-colors group-hover:text-accent">↗</span>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
        <CatalogComparison products={comparedProducts} onRemove={workspace.toggleCompare} onClear={workspace.clearCompare} />
      </div>
    </>
  );
}
