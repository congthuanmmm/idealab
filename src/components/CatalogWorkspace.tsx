"use client";

import { useEffect, useId, useRef, useState } from "react";
import { productRevenue } from "@/lib/product-metrics";
import type { ProductWithIdea } from "@/lib/content";
import { PublishedRevenue, StoreListings, WebTraffic } from "./Metric";

const storageKey = "ngach-saved-v1";
type Saved = { products: string[]; niches: string[] };
const empty: Saved = { products: [], niches: [] };
const toggle = (list: string[], slug: string) =>
  list.includes(slug) ? list.filter((item) => item !== slug) : [...list, slug];

export function useCatalogWorkspace() {
  const [saved, setSaved] = useState<Saved>(empty);
  const [ready, setReady] = useState(false);
  const [compared, setCompared] = useState<string[]>([]);
  useEffect(() => {
    try {
      const value = JSON.parse(localStorage.getItem(storageKey) ?? "null");
      if (value) {
        const strings = (items: unknown) => Array.isArray(items) ? items.filter((item): item is string => typeof item === "string") : [];
        setSaved({ products: strings(value.products), niches: strings(value.niches) });
      }
    } catch {}
    setReady(true);
  }, []);
  useEffect(() => {
    if (ready) {
      try { localStorage.setItem(storageKey, JSON.stringify(saved)); } catch {}
    }
  }, [ready, saved]);
  return {
    savedProducts: saved.products,
    savedNiches: saved.niches,
    compared,
    toggleProduct: (slug: string) => setSaved((state) => ({ ...state, products: toggle(state.products, slug) })),
    toggleNiche: (slug: string) => setSaved((state) => ({ ...state, niches: toggle(state.niches, slug) })),
    toggleCompare: (slug: string) => setCompared((state) => state.length < 3 || state.includes(slug) ? toggle(state, slug) : state),
    clearCompare: () => setCompared([]),
  };
}

const actionClass = "inline-flex h-9 items-center justify-center rounded-lg border border-border-strong bg-card px-3 text-[13px] font-medium text-foreground transition-colors duration-150 hover:bg-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-50";

const catalogActionBase = "inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-transparent text-[13px] font-medium text-muted transition-colors duration-150 hover:border-border hover:bg-hover hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent aria-pressed:border-accent/30 aria-pressed:bg-accent-soft aria-pressed:text-accent disabled:opacity-40";

export function CatalogActions({ slug, label, saved, onSave, compared, onCompare, compareFull, compact = false }: {
  slug: string; label: string; saved: boolean; onSave: (slug: string) => void;
  compared?: boolean; onCompare?: (slug: string) => void; compareFull?: boolean; compact?: boolean;
}) {
  const sizeClass = compact ? "h-8 px-2 lg:size-7 lg:px-0" : "h-9 px-2.5";
  const labelClass = compact ? "lg:sr-only" : "";
  return (
    <div className="flex shrink-0 flex-nowrap items-center gap-1">
      <button type="button" className={`${catalogActionBase} ${sizeClass}`} title={saved ? "Bỏ lưu" : "Lưu"} aria-label={`Lưu ${label}`} aria-pressed={saved} onClick={() => onSave(slug)}>
        <span aria-hidden="true" className="text-[14px] leading-none">{saved ? "♥" : "♡"}</span>
        <span className={labelClass}>{saved ? "Đã lưu" : "Lưu"}</span>
      </button>
      {onCompare && <button type="button" className={`${catalogActionBase} ${sizeClass}`} title={compared ? "Bỏ so sánh" : "So sánh"} aria-label={`So sánh ${label}`} aria-pressed={compared} disabled={compareFull && !compared} onClick={() => onCompare(slug)}>
        <span aria-hidden="true" className="text-[14px] leading-none">{compared ? "✓" : "⇄"}</span>
        <span className={labelClass}>{compared ? "Đã chọn" : "So sánh"}</span>
      </button>}
    </div>
  );
}

const compareMetrics: [string, (product: ProductWithIdea) => React.ReactNode][] = [
  ["Loại và ngách", (p) => `${p.kind === "app" ? "App" : "SaaS"} · ${p.idea.title}`],
  ["Lượt truy cập", (p) => <WebTraffic product={p} detail />],
  ["Doanh thu", (p) => <PublishedRevenue product={p} detail />],
  ["Cửa hàng", (p) => <StoreListings product={p} detail />],
];

function ComparisonWarning({ products }: { products: ProductWithIdea[] }) {
  if (products.length < 2) return null;

  const comparableRevenue = productRevenue(products[0]).some(({ group }) =>
    group && products.every((product) => productRevenue(product).some((item) => item.group === group)),
  );
  const traffic = products[0].traffic;
  const comparableTraffic = traffic?.measuredMonth && products.every((product) =>
    product.traffic?.measuredMonth === traffic.measuredMonth && product.traffic?.unit === traffic.unit,
  );
  if (comparableRevenue && comparableTraffic) return null;

  return (
    <p className="p-3 text-sm text-muted">
      {!comparableRevenue && "Doanh thu thiếu dữ liệu hoặc khác loại, đơn vị hay kỳ đo. "}
      {!comparableTraffic && "Lượt truy cập thiếu dữ liệu, chưa rõ kỳ đo hoặc khác kỳ. "}
      Xem từng số liệu theo nguồn công bố.
    </p>
  );
}

export function CatalogComparison({ products, onRemove, onClear }: {
  products: ProductWithIdea[]; onRemove: (slug: string) => void; onClear: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [partnerSlug, setPartnerSlug] = useState<string>();
  const mobileDialog = useRef<HTMLDialogElement>(null);
  const mobileTitle = useId();
  const mobileOpener = useRef<HTMLButtonElement>(null);
  const mobileClose = useRef<HTMLButtonElement>(null);
  if (!products.length) return null;
  const partners = products.slice(1);
  const partner = partners.find((product) => product.slug === partnerSlug) ?? partners[0];
  const mobileProducts = partner ? [products[0], partner] : [products[0]];
  return (
    <section className="sticky bottom-3 z-20 mx-4 my-4 rounded-[14px] border border-border-strong bg-card p-3.5 sm:mx-8 lg:mx-12" aria-label="So sánh sản phẩm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-mono text-[13px] font-medium text-foreground" role="status">Đã chọn {products.length}/3 sản phẩm</p>
        <div className="flex gap-2">
          <button type="button" ref={mobileOpener} className={`${actionClass} md:hidden`} aria-haspopup="dialog" onClick={() => {
            mobileDialog.current?.showModal();
            mobileClose.current?.focus({ preventScroll: true });
          }}>Xem so sánh</button>
          <button type="button" className={`${actionClass} hidden md:inline-flex md:items-center`} aria-expanded={open} onClick={() => setOpen(!open)}>{open ? "Thu gọn" : "Xem so sánh"}</button>
          <button type="button" className={actionClass} onClick={() => { onClear(); setOpen(false); }}>Bỏ chọn tất cả</button>
        </div>
      </div>
      <dialog
        ref={mobileDialog}
        aria-labelledby={mobileTitle}
        onClose={() => mobileOpener.current?.focus({ preventScroll: true })}
        className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none overflow-y-auto overscroll-contain bg-card text-foreground"
      >
        <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-border bg-card px-4 py-3">
          <h2 id={mobileTitle} className="text-xl font-bold">So sánh sản phẩm</h2>
          <button type="button" ref={mobileClose} className={actionClass} onClick={() => mobileDialog.current?.close()}>Đóng</button>
        </div>
        {partners.length > 1 && (
          <div className="px-4 pt-4">
            <label htmlFor={`${mobileTitle}-partner`} className="mb-1 block text-sm font-semibold">So sánh với</label>
            <select id={`${mobileTitle}-partner`} value={partner?.slug} onChange={(event) => setPartnerSlug(event.target.value)} className="min-h-11 w-full rounded-lg border border-border bg-card px-3 text-sm focus-visible:outline-2 focus-visible:outline-accent">
              {partners.map((product) => <option key={product.slug} value={product.slug}>{product.name}</option>)}
            </select>
          </div>
        )}
        <div className="px-4 py-3">
          <div className="mb-3 rounded-lg bg-surface-subtle empty:hidden"><ComparisonWarning products={mobileProducts} /></div>
          <table className="w-full table-fixed border-separate border-spacing-0 text-left text-sm">
            <thead className="sticky top-[69px] z-10 bg-card">
              <tr>{mobileProducts.map((product) => (
                <th key={product.slug} scope="col" className="border-b border-border p-2 align-top">
                  <div className="font-bold [overflow-wrap:anywhere]">{product.name}</div>
                  <button type="button" className="min-h-11 text-sm text-accent underline underline-offset-4" aria-label={`Bỏ chọn ${product.name}`} onClick={() => {
                    if (products.length === 1) mobileDialog.current?.close();
                    else mobileClose.current?.focus({ preventScroll: true });
                    onRemove(product.slug);
                  }}>Bỏ chọn</button>
                </th>
              ))}</tr>
            </thead>
            <tbody>{compareMetrics.map(([label, render]) => (
              <tr key={label} className="align-top">
                {mobileProducts.map((product) => (
                  <td key={product.slug} className="border-b border-border px-2 py-3 [overflow-wrap:anywhere] [&_.whitespace-nowrap]:whitespace-normal">
                    <div className="mb-1 text-xs font-semibold text-muted">{label}</div>
                    {render(product)}
                  </td>
                ))}
              </tr>
            ))}</tbody>
          </table>
        </div>
      </dialog>
      {open && (
        <div className="mt-3 hidden max-h-[55svh] overflow-auto rounded-lg border border-border md:block">
          <ComparisonWarning products={products} />
          <table className="w-full min-w-[36rem] text-left text-sm">
            <thead className="bg-surface-subtle"><tr><th scope="col" className="p-3">Chỉ số</th>{products.map((p) => <th key={p.slug} scope="col" className="p-3">{p.name}<button type="button" className={`ml-2 ${actionClass}`} aria-label={`Bỏ chọn ${p.name}`} onClick={() => onRemove(p.slug)}>×</button></th>)}</tr></thead>
            <tbody>
              {compareMetrics.map(([label, render]) => (
                <tr key={label} className="border-t border-border"><th scope="row" className="p-3 font-medium">{label}</th>{products.map((p) => <td key={p.slug} className="p-3 align-top">{render(p)}</td>)}</tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
