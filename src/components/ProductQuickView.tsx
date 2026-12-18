"use client";

import Link from "next/link";
import { createContext, useContext, useEffect, useId, useRef, useState, type ReactNode } from "react";
import type { ProductWithIdea } from "@/lib/content";
import type { Product } from "@/lib/schema";
import { PublishedRevenue, StoreListings, WebTraffic } from "./Metric";
import { ProductIcon } from "./ProductIcon";
import { VisitButton } from "./VisitButton";

type QuickViewProduct = Product | ProductWithIdea;

const QuickViewContext = createContext<((product: QuickViewProduct, trigger: HTMLButtonElement) => void) | null>(null);

export function ProductQuickViewRoot({ children, from }: { children: ReactNode; from: string }) {
  const [product, setProduct] = useState<QuickViewProduct | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  const nicheUrl = product && "idea" in product ? `/y-tuong/${product.idea.slug}` : from.startsWith("/y-tuong/") ? from : null;

  useEffect(() => {
    if (product && dialog.current && !dialog.current.open) dialog.current.showModal();
  }, [product]);

  function open(nextProduct: QuickViewProduct, trigger: HTMLButtonElement) {
    opener.current = trigger;
    setProduct(nextProduct);
  }

  function close() {
    setProduct(null);
    opener.current?.focus({ preventScroll: true });
  }

  return (
    <QuickViewContext.Provider value={open}>
      {children}
      <dialog
        ref={dialog}
        aria-labelledby={titleId}
        onClose={close}
        onClick={(event) => { if (event.target === event.currentTarget) event.currentTarget.close(); }}
        className="fixed inset-0 m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-lg overflow-y-auto overscroll-contain rounded-2xl border border-border bg-background text-foreground shadow-xl backdrop:bg-black/55"
      >
        {product && (
          <div className="p-5 sm:p-6">
            <div className="flex items-start gap-3">
              <ProductIcon src={product.iconPath} name={product.name} size={40} />
              <div className="min-w-0 flex-1">
                <h2 id={titleId} className="text-xl font-bold leading-tight">{product.name}</h2>
                <p className="mt-1 text-sm text-muted">{product.tagline}</p>
                {product.developer && <p className="text-sm text-muted">{product.developer}</p>}
              </div>
              <button
                type="button"
                className="-mr-1 -mt-1 grid size-11 shrink-0 cursor-pointer place-items-center rounded-lg text-xl text-muted hover:bg-hover hover:text-foreground focus-visible:outline-2 focus-visible:outline-accent"
                onClick={() => dialog.current?.close()}
                aria-label="Đóng xem nhanh"
              >
                ×
              </button>
            </div>
            <dl className="my-4 divide-y divide-border border-y border-border text-sm">
              <div className="py-3">
                <dt className="font-semibold">{product.traffic?.unit === "installs" ? "Lượt cài đặt" : "Lượt truy cập"}</dt>
                <dd className="mt-1"><WebTraffic product={product} detail /></dd>
              </div>
              <div className="py-3">
                <dt className="font-semibold">Revenue</dt>
                <dd className="mt-1"><PublishedRevenue product={product} detail /></dd>
              </div>
              <div className="py-3">
                <dt className="font-semibold">Cửa hàng</dt>
                <dd className="mt-1"><StoreListings product={product} detail /></dd>
              </div>
            </dl>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <VisitButton product={product} from={from} />
              {product.affiliateUrl && <span className="text-sm text-muted">Tiếp thị</span>}
              {nicheUrl && product.research?.mvp && (
                <Link href={`${nicheUrl}#mvp`} className="font-semibold text-accent hover:underline" onClick={() => dialog.current?.close()}>
                  Xem MVP tham khảo →
                </Link>
              )}
              {"idea" in product && (
                <Link href={`/y-tuong/${product.idea.slug}#san-pham-${product.slug}`} className="font-semibold text-accent hover:underline" onClick={() => dialog.current?.close()}>
                  Xem ngách {product.idea.title} →
                </Link>
              )}
            </div>
          </div>
        )}
      </dialog>
    </QuickViewContext.Provider>
  );
}

export function ProductQuickViewButton({ product, more, children, className }: { product: QuickViewProduct; more?: number; children?: ReactNode; className?: string }) {
  const open = useContext(QuickViewContext);

  return (
    <button
      type="button"
      aria-haspopup="dialog"
      aria-label={more === undefined ? `Xem nhanh ${product.name}` : `Xem thêm ${more} số liệu doanh thu của ${product.name}`}
      title={more === undefined ? `Xem nhanh ${product.name}` : undefined}
      onClick={(event) => open?.(product, event.currentTarget)}
      className={className ?? (more === undefined
        ? "inline-flex min-h-9 cursor-pointer items-center whitespace-nowrap rounded-md px-2.5 font-semibold text-accent hover:bg-accent-soft focus-visible:outline-2 focus-visible:outline-accent"
        : "inline-flex min-h-6 cursor-pointer items-center rounded bg-accent-soft px-1.5 text-xs font-semibold text-accent hover:underline focus-visible:outline-2 focus-visible:outline-accent")}
    >
      {children ?? (more === undefined ? "Xem nhanh" : `+${more}`)}
    </button>
  );
}
