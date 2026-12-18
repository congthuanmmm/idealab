"use client";

import Link from "next/link";
import { useId, useRef, useSyncExternalStore, type ReactNode } from "react";
import type { Idea } from "@/lib/schema";
import type { ProductWithIdea } from "@/lib/content";
import { PLATFORM_VI, monthlyVisits } from "@/lib/format";
import { productRevenue, revenueGroupLabel, revenueSortValue } from "@/lib/product-metrics";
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
const controlClass = "min-h-10 rounded-lg border border-input bg-card px-2.5 text-sm font-medium focus-visible:outline-2 focus-visible:outline-accent";
const compareNames = (a: string, b: string) => a.localeCompare(b, "vi", { numeric: true });

function readTab(params: URLSearchParams, hash: string): Tab {
  const legacy = legacyTabs[hash as keyof typeof legacyTabs];
  const tab = params.get("tab");
  return legacy ?? (tab && Object.hasOwn(tabs, tab) ? tab as Tab : "discover");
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

function trackToolbarHeight(toolbar: HTMLDivElement | null) {
  if (!toolbar) return;
  const section = toolbar.parentElement;
  if (!section) return;
  const update = () => section.style.setProperty("--catalog-column-top", `calc(65px + ${toolbar.offsetHeight}px)`);
  update();
  const observer = new ResizeObserver(update);
  observer.observe(toolbar);
  return () => {
    observer.disconnect();
    section.style.removeProperty("--catalog-column-top");
  };
}

function Filter({ label, value, onChange, children }: {
  label: string; value: string; onChange: (value: string) => void; children: ReactNode;
}) {
  return (
    <select aria-label={label} value={value} onChange={(event) => onChange(event.target.value)} className={`${controlClass} max-w-full`}>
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
  const sort = params.get("sort") ?? "name";
  const view = params.get("view") === "cards" ? "cards" : "table";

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
  const hasRevenue = (product: ProductWithIdea) => Boolean(product.revenue || product.revenueAllTime || product.revenueObservations?.length);
  const hasTraffic = (product: ProductWithIdea) => product.traffic?.unit === "visits";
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
  const revenueGroupCounts = new Map<string, number>();
  for (const product of shownProducts) {
    const groups = new Set(productRevenue(product).flatMap(({ group }) => group ? [group] : []));
    for (const group of groups) revenueGroupCounts.set(group, (revenueGroupCounts.get(group) ?? 0) + 1);
  }
  const revenueGroups = [...revenueGroupCounts.keys()].filter((group) => (revenueGroupCounts.get(group) ?? 0) >= 2).sort().reverse();
  const canSortTraffic = shownProducts.filter((product) => monthlyVisits(product) !== null).length >= 2;
  const validSort = (sort === "traffic" && canSortTraffic) || revenueGroups.includes(sort) ? sort : "name";
  if (isProductView && validSort !== "name") {
    const sortValue = validSort === "traffic" ? monthlyVisits : (product: ProductWithIdea) => revenueSortValue(product, validSort);
    shownProducts.sort((a, b) => (sortValue(b) ?? -1) - (sortValue(a) ?? -1));
  }
  const isPreview = tab === "discover" && !search;
  const visibleIdeas = isPreview ? shownIdeas.slice(0, previewCount) : shownIdeas;
  const visibleProducts = shownProducts;
  const savedCount = workspace.savedNiches.length + workspace.savedProducts.length;

  const comparedProducts = workspace.compared.flatMap((slug) => {
    const product = products.find((item) => item.slug === slug);
    return product ? [product] : [];
  });

  function shortcutHref(key: "revenue" | "traffic" | "reports") {
    if (key === "reports") return "/?tab=niches&report=available#y-tuong";
    return `/?data=${key}#top-san-pham`;
  }

  function clearFilters() {
    const next = new URL(window.location.href);
    for (const key of ["q", "kind", "niche", "data", "report", "sort", "platform"]) next.searchParams.delete(key);
    if (next.href === window.location.href) return;
    window.history.pushState(null, "", next.href);
    window.dispatchEvent(new Event("catalog-location"));
  }

  function reportFilter() {
    return (
      <Filter label="Lọc theo báo cáo ngách" value={report} onChange={(value) => updateParam("report", value)}>
        <option value="">Báo cáo ngách</option>
        <option value="available">Có báo cáo</option>
        <option value="unavailable">Chưa có báo cáo</option>
      </Filter>
    );
  }

  function dataFilter() {
    return (
      <Filter label="Lọc theo dữ liệu" value={data} onChange={(value) => updateParam("data", value)}>
        <option value="">Dữ liệu</option>
        <option value="revenue">Có doanh thu</option>
        {trafficNiches.size > 0 && <option value="traffic">Có lượt truy cập</option>}
        <option value="none">Chưa có doanh thu và lượt truy cập</option>
      </Filter>
    );
  }

  const advancedCount = [niche, data, report, sort !== "name"].filter(Boolean).length;

  function nicheFilter() {
    return (
      <Filter label="Lọc sản phẩm theo ngách" value={niche} onChange={(value) => updateParam("niche", value)}>
        <option value="">Tất cả ngách</option>
        {orderedIdeas.map((idea) => <option key={idea.slug} value={idea.slug}>{idea.title}</option>)}
      </Filter>
    );
  }

  function sortFilter() {
    return (
      <Filter label="Sắp xếp sản phẩm" value={validSort} onChange={(value) => updateParam("sort", value === "name" ? "" : value)}>
        <option value="name">Tên A–Z</option>
        {revenueGroups.map((group) => <option value={group} key={group}>{revenueGroupLabel(group)}</option>)}
        {canSortTraffic && <option value="traffic">Lượt truy cập tháng</option>}
      </Filter>
    );
  }

  return (
    <>
      <CatalogSearch
        query={query}
        onChange={(value) => updateParam("q", value, true)}
        niches={search ? matchingIdeas.slice(0, 5).map((idea) => ({ title: idea.title, subtitle: idea.tagline, href: `/y-tuong/${idea.slug}` })) : []}
        products={search ? matchingProducts.slice(0, 5).map((product) => ({
          title: product.name, subtitle: product.idea.title, href: `/y-tuong/${product.idea.slug}#san-pham-${product.slug}`,
        })) : []}
      />
      <div className="mx-auto mt-2.5 grid max-w-3xl auto-cols-fr grid-flow-col divide-x divide-border overflow-hidden rounded-lg border border-border bg-card sm:mt-3 sm:gap-3 sm:divide-x-0 sm:overflow-visible sm:border-0 sm:bg-transparent">
        {([
          ["revenue", "Có doanh thu", "Revenue", products.filter(hasRevenue).length, "sản phẩm"],
          ["traffic", "Có lượt truy cập", "Truy cập", products.filter(hasTraffic).length, "sản phẩm"],
          ["reports", "Báo cáo Việt Nam", "Báo cáo", reportNiches.size, "ngách"],
        ] as const).filter(([, , , count]) => count > 0).map(([key, label, mobileLabel, count, unit]) => (
          <Link key={key} href={shortcutHref(key)} className="group flex min-h-10 min-w-0 items-center justify-center gap-1.5 px-1 text-sm leading-tight hover:bg-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent sm:block sm:rounded-lg sm:border sm:border-border sm:bg-card sm:px-4 sm:py-2 sm:hover:border-accent/40">
            <span className="hidden font-semibold text-muted sm:block">{label}</span>
            <span className="text-muted sm:hidden">{mobileLabel}</span>
            <span className="font-bold tabular-nums">{count}</span> <span className="hidden text-xs text-muted sm:inline">{unit}</span>
            <span aria-hidden="true" className="float-right hidden rounded bg-accent-soft px-1.5 py-0.5 text-accent group-hover:translate-x-0.5 sm:inline">↗</span>
          </Link>
        ))}
      </div>
      <div id="catalog" className="mt-3.5 scroll-mt-20 sm:mt-7">
        {tab === "saved" && !savedCount && <p className="py-6 text-sm text-muted">Lưu ngách và sản phẩm để xem lại tại đây.</p>}

        {(tab !== "niches" && (tab !== "saved" || savedCount > 0)) && (
          <section id="top-san-pham" className="scroll-mt-20 [--catalog-column-top:auto]" aria-labelledby="catalog-products">
            <div ref={trackToolbarHeight} data-catalog-toolbar className="md:sticky md:top-[65px] md:z-[25] md:border-b md:border-border md:bg-background md:py-2">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="md:flex md:items-baseline md:gap-3">
                <h2 id="catalog-products" className="text-xl font-bold">Danh sách sản phẩm</h2>
                <p className="text-sm text-muted sm:mt-1" role="status">{visibleProducts.length} sản phẩm</p>
              </div>
              {isProductView && (
                <div role="group" aria-label="Kiểu hiển thị" className="hidden gap-1 rounded-lg bg-surface-subtle p-1 lg:flex">
                  {(["table", "cards"] as const).map((option) => (
                    <button key={option} type="button" aria-pressed={view === option} onClick={() => updateParam("view", option === "table" ? "" : option)} className="min-h-8 cursor-pointer rounded px-3 text-sm text-muted aria-pressed:bg-card aria-pressed:font-semibold aria-pressed:text-foreground">
                      {option === "cards" ? "Thẻ" : "Bảng"}
                    </button>
                  ))}
                </div>
              )}
            </div>
            {isProductView && (
              <div className="mt-2 flex flex-wrap items-center gap-1.5 md:gap-2">
                <div role="group" aria-label="Lọc theo loại sản phẩm" className="inline-flex rounded-lg border border-border bg-card p-0.5">
                  {([["", "Tất cả"], ["saas", "SaaS"], ["app", "App"]] as const).map(([value, label]) => (
                    <button key={label} type="button" aria-pressed={kind === value} onClick={() => updateParam("kind", value)} className="min-h-9 rounded-md px-2.5 text-sm font-semibold text-muted hover:bg-hover aria-pressed:bg-accent-soft aria-pressed:text-accent">{label}</button>
                  ))}
                </div>
                <div className="hidden min-w-0 flex-wrap gap-2 lg:flex">{nicheFilter()}{dataFilter()}{sortFilter()}</div>
                <button type="button" aria-haspopup="dialog" onClick={() => filterDialog.current?.showModal()} className={controlClass}>Bộ lọc{advancedCount ? ` (${advancedCount})` : ""}</button>
                {(query || niche || kind || data || report || sort !== "name") && (
                  <button type="button" onClick={clearFilters} className="min-h-10 px-1 text-sm text-accent hover:underline">Xóa bộ lọc</button>
                )}
                <dialog ref={filterDialog} aria-labelledby={filterDialogTitle} className="fixed inset-x-0 bottom-0 top-auto m-0 max-h-[85dvh] w-full max-w-none overflow-y-auto rounded-t-2xl border border-border bg-card p-5 text-foreground backdrop:bg-black/40 md:inset-0 md:m-auto md:h-fit md:max-w-md md:rounded-xl">
                  <div className="flex items-center justify-between gap-3">
                    <h3 id={filterDialogTitle} className="text-lg font-bold">Bộ lọc và sắp xếp</h3>
                    <form method="dialog"><button className={controlClass}>Đóng</button></form>
                  </div>
                  <div className="mt-4 grid gap-2">
                    {nicheFilter()}
                    {dataFilter()}
                    {reportFilter()}
                    {sortFilter()}
                  </div>
                </dialog>
              </div>
            )}
            </div>
            <div className="mt-3">
              {visibleProducts.length ? (
                <ProductTable
                  products={visibleProducts}
                  from="/"
                  showIdea
                  reportNiches={[...reportNiches]}
                  view={isProductView ? view : "cards"}
                  renderActions={(product) => (
                    <CatalogActions
                      slug={product.slug}
                      label={product.name}
                      saved={workspace.savedProducts.includes(product.slug)}
                      onSave={workspace.toggleProduct}
                      compared={workspace.compared.includes(product.slug)}
                      onCompare={workspace.toggleCompare}
                      compareFull={workspace.compared.length >= 3}
                    />
                  )}
                />
              ) : <p className="py-5 text-sm text-muted">Không có sản phẩm phù hợp.</p>}
            </div>
          </section>
        )}

        {(tab !== "products" && (tab !== "saved" || savedCount > 0)) && (
          <section id="y-tuong" className="mt-8 scroll-mt-20" aria-labelledby="catalog-niches">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 id="catalog-niches" className="text-xl font-bold">Khám phá theo ngách</h2>
                <p className="mt-1 text-sm text-muted" role="status">{visibleIdeas.length}{isPreview ? ` / ${shownIdeas.length}` : ""} ngách</p>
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
                <Link href="/?tab=niches#y-tuong" className="text-sm font-semibold text-accent hover:underline">Xem tất cả ngách →</Link>
              ) : null}
            </div>
            {visibleIdeas.length ? (
              <ul className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {visibleIdeas.map((idea) => (
                  <li key={idea.slug} className="flex min-w-0 flex-col rounded-xl border border-border bg-card">
                    <Link href={`/y-tuong/${idea.slug}`} className="group flex flex-1 gap-3 rounded-xl p-4 focus-visible:outline-2 focus-visible:outline-accent">
                      <NicheIcon slug={idea.slug} />
                      <div className="min-w-0">
                        <h3 className="font-semibold group-hover:text-accent">{idea.title}</h3>
                        <p className="mt-1 line-clamp-2 text-sm text-muted">{idea.tagline}</p>
                        <p className="mt-2 flex flex-wrap gap-x-2 text-xs font-medium text-muted">
                          <span>{PLATFORM_VI[idea.platform]}</span>
                          <span>{idea.count} sản phẩm</span>
                          {idea.hasReport && <span>Có báo cáo</span>}
                        </p>
                      </div>
                    </Link>
                    <div className="flex items-center justify-between gap-2 px-4 pb-3">
                      <div className="flex flex-wrap gap-1">
                        {products.filter((product) => product.idea.slug === idea.slug).slice(0, 4).map((product) =>
                          <ProductIcon key={product.slug} src={product.iconPath} name={product.name} size={24} />
                        )}
                      </div>
                      <CatalogActions slug={idea.slug} label={idea.title} saved={workspace.savedNiches.includes(idea.slug)} onSave={workspace.toggleNiche} />
                    </div>
                  </li>
                ))}
              </ul>
            ) : <p className="py-5 text-sm text-muted">Không có ngách phù hợp.</p>}
          </section>
        )}

        {tab === "discover" && (
          <section className="mt-8 border-t border-border pt-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-xl font-bold">Cẩm nang dành cho Vibe Coder</h2>
              <Link href="/cam-nang" className="text-sm font-semibold text-accent hover:underline">Xem cẩm nang →</Link>
            </div>
            <ul className="mt-3 grid gap-3 md:grid-cols-3">
              {guides.map(({ title, href }) => (
                <li key={href}>
                  <Link href={href} className="flex h-full items-center justify-between gap-3 rounded-xl border border-border bg-card p-4 font-semibold hover:bg-hover">
                    {title}<span aria-hidden="true" className="text-accent">↗</span>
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
