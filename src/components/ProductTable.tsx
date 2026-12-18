import Link from "next/link";
import type { ReactNode } from "react";
import type { ProductWithIdea } from "@/lib/content";
import type { Product } from "@/lib/schema";
import { PublishedRevenue, StoreListings, WebTraffic } from "./Metric";
import { ProductIcon } from "./ProductIcon";
import { ProductQuickViewButton, ProductQuickViewRoot } from "./ProductQuickView";
import { VisitButton } from "./VisitButton";

export function ProductTable<T extends Product | ProductWithIdea>({
  products,
  from,
  showIdea = false,
  view = "table",
  renderActions,
  reportNiches = [],
}: {
  products: T[];
  from: string;
  nicheSlug?: string;
  showIdea?: boolean;
  view?: "table" | "cards";
  reportNiches?: readonly string[];
  renderActions?: (product: T) => ReactNode;
}) {
  const isTable = view === "table";
  const cellPadding = isTable ? "lg:px-3 lg:py-3.5" : "";
  const cardLabel = `mb-0.5 block text-sm font-medium text-muted ${isTable ? "lg:hidden" : ""}`;
  const metricCell = `min-w-0 text-sm leading-tight tabular-nums ${isTable ? "lg:text-center" : ""} ${cellPadding}`;
  const hasInstalls = products.some((product) => product.traffic?.unit === "installs");

  return (
    <ProductQuickViewRoot from={from}>
      {products.some((p) => p.affiliateUrl) && (
        <p className="mb-3 text-sm text-muted">
          Ngach.app có thể nhận hoa hồng từ các liên kết được đánh dấu Tiếp thị.
        </p>
      )}
      <div className={isTable ? "lg:rounded-xl lg:border lg:border-border lg:bg-card" : ""}>
        <table role="table" aria-label="So sánh sản phẩm" className={`block w-full text-left text-sm ${isTable ? "lg:table" : ""}`}>
          <thead
            role="rowgroup"
            className={`sr-only ${isTable ? "lg:not-sr-only lg:sticky lg:top-[var(--catalog-column-top,65px)] lg:z-20 lg:table-header-group lg:bg-surface-subtle lg:text-muted lg:shadow-[0_1px_var(--border)]" : ""}`}
          >
            <tr role="row">
              <th scope="col" className="px-3 py-2 font-medium">Sản phẩm</th>
              {showIdea && <th scope="col" className="px-3 py-2 font-medium">Ngách</th>}
              <th scope="col" className="px-3 py-2 text-center font-medium lg:min-w-32 lg:whitespace-nowrap">{hasInstalls ? "Truy cập / cài đặt" : "Lượt truy cập"}</th>
              <th scope="col" className="px-3 py-2 text-center font-medium">Revenue</th>
              <th scope="col" className="px-3 py-2 font-medium">Cửa hàng</th>
              <th scope="col" className="px-3 py-2 text-right font-medium lg:w-[15rem]">Thao tác</th>
            </tr>
          </thead>
          <tbody role="rowgroup" className={`grid gap-3 ${isTable ? "md:grid-cols-2 lg:table-row-group" : "sm:grid-cols-2"}`}>
            {products.map((p) => (
              <tr
                role="row"
                id={`san-pham-${p.slug}`}
                key={p.slug}
                className={`grid min-w-0 scroll-mt-40 grid-cols-2 content-start gap-x-3 gap-y-2 rounded-xl border border-border bg-card p-3 ${isTable ? "lg:table-row lg:rounded-none lg:border-x-0 lg:border-t-0 lg:bg-transparent lg:p-0 lg:last:border-b-0 lg:hover:bg-hover" : ""}`}
              >
                <th role="rowheader" scope="row" className={`col-span-2 min-w-0 text-left font-normal ${cellPadding}`}>
                  <ProductQuickViewButton product={p} className="group flex min-h-11 min-w-0 cursor-pointer items-center gap-2.5 rounded-md text-left focus-visible:outline-2 focus-visible:outline-accent">
                    <ProductIcon src={p.iconPath} name={p.name} size={36} />
                    <span className="min-w-0">
                      <span className="flex flex-wrap items-baseline gap-x-2">
                        <span className="text-[17px] font-bold leading-tight text-foreground group-hover:text-accent">{p.name}</span>
                        <span className="text-sm text-muted">{p.kind === "app" ? "App" : "SaaS"}</span>
                        <span className="whitespace-nowrap text-sm font-semibold text-accent underline-offset-4 group-hover:underline">Xem nhanh</span>
                      </span>
                      <span className="mt-0.5 block max-w-[38ch] text-sm leading-tight text-muted lg:line-clamp-1">{p.tagline}</span>
                    </span>
                  </ProductQuickViewButton>
                </th>
                {showIdea && (
                  <td role="cell" className={`col-span-2 text-sm leading-tight text-muted ${cellPadding}`}>
                    {"idea" in p && (
                      <div className="flex items-center gap-x-2 gap-y-0.5 lg:flex-wrap xl:flex-nowrap">
                        <Link href={`/y-tuong/${p.idea.slug}#san-pham-${p.slug}`} className="inline-flex min-h-9 items-center underline-offset-4 hover:text-accent hover:underline focus-visible:outline-2 focus-visible:outline-accent">
                          {p.idea.title}
                        </Link>
                        {reportNiches.includes(p.idea.slug) && (
                          <Link href={`/y-tuong/${p.idea.slug}/bao-cao`} aria-label={`Báo cáo thị trường ${p.idea.title}`} title="Báo cáo thị trường Việt Nam" className="inline-flex min-h-9 shrink-0 items-center whitespace-nowrap rounded-md px-1.5 text-sm font-semibold text-accent underline-offset-4 hover:bg-accent-soft hover:underline focus-visible:outline-2 focus-visible:outline-accent">
                            Báo cáo
                          </Link>
                        )}
                      </div>
                    )}
                  </td>
                )}
                <td role="cell" className={metricCell}>
                  <span aria-hidden="true" className={cardLabel}>{p.traffic?.unit === "installs" ? "Lượt cài đặt" : "Lượt truy cập"}</span>
                  <WebTraffic product={p} />
                </td>
                <td role="cell" className={metricCell}>
                  <span aria-hidden="true" className={cardLabel}>Revenue</span>
                  <PublishedRevenue product={p} renderMore={(count) => <ProductQuickViewButton product={p} more={count} />} />
                </td>
                <td role="cell" className={`col-span-2 ${metricCell} ${p.storeUrls.appStore || p.storeUrls.googlePlay ? "" : isTable ? "sr-only lg:not-sr-only" : "sr-only"}`}>
                  <span aria-hidden="true" className={cardLabel}>Cửa hàng</span>
                  <StoreListings product={p} />
                </td>
                <td role="cell" className={`col-span-2 ${cellPadding}`}>
                  <div className={`flex flex-wrap items-center gap-x-2 gap-y-1 ${isTable ? "lg:justify-end" : ""}`}>
                    <VisitButton product={p} from={from} compact />
                    {renderActions?.(p)}
                    {p.affiliateUrl && <span className="text-sm text-muted">Tiếp thị</span>}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </ProductQuickViewRoot>
  );
}
