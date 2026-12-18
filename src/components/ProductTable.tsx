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
  renderActions?: (product: T, options: { compact: boolean }) => ReactNode;
}) {
  const isTable = view === "table";
  const cellPadding = isTable ? "lg:px-3 lg:py-3" : "";
  const cardLabel = `oa-label mb-1 block ${isTable ? "lg:hidden" : ""}`;
  const metricCell = `min-w-0 text-[13px] leading-tight tabular-nums ${isTable ? "lg:text-right" : ""} ${cellPadding}`;
  const hasInstalls = products.some((product) => product.traffic?.unit === "installs");

  return (
    <ProductQuickViewRoot from={from}>
      {products.some((p) => p.affiliateUrl) && (
        <p className="mb-3 text-xs text-muted">
          Ngach.app có thể nhận hoa hồng từ các liên kết được đánh dấu Tiếp thị.
        </p>
      )}
      <div className={isTable ? "lg:overflow-hidden lg:rounded-[14px] lg:border lg:border-border lg:bg-card" : ""}>
        <table role="table" aria-label="So sánh sản phẩm" className={`block w-full text-left text-sm ${isTable ? "lg:table lg:table-fixed lg:border-collapse" : ""}`}>
          <thead
            role="rowgroup"
            className={`sr-only ${isTable ? "lg:not-sr-only lg:table-header-group lg:border-b lg:border-border lg:bg-surface-subtle/75" : ""}`}
          >
            <tr role="row">
              <th scope="col" className={`oa-label px-3 py-2.5 text-left ${showIdea ? "lg:w-[28%]" : "lg:w-[39%]"}`}>Sản phẩm</th>
              {showIdea && <th scope="col" className="oa-label px-3 py-2.5 text-left lg:w-[19%]">Ngách</th>}
              <th scope="col" className={`oa-label px-3 py-2.5 text-right lg:whitespace-nowrap ${showIdea ? "lg:w-[11%]" : "lg:w-[13%]"}`}>{hasInstalls ? "Truy cập / cài đặt" : "Lượt truy cập"}</th>
              <th scope="col" className={`oa-label px-3 py-2.5 text-right ${showIdea ? "lg:w-[18%]" : "lg:w-[20%]"}`}>Revenue</th>
              <th scope="col" className={`oa-label px-3 py-2.5 text-left ${showIdea ? "lg:w-[13%]" : "lg:w-[16%]"}`}>Cửa hàng</th>
              <th scope="col" className={`oa-label px-2.5 py-2.5 text-right ${showIdea ? "lg:w-[11%]" : "lg:w-[12%]"}`}>Thao tác</th>
            </tr>
          </thead>
          <tbody role="rowgroup" className={`grid gap-3 ${isTable ? "md:grid-cols-2 lg:table-row-group lg:divide-y lg:divide-border" : "sm:grid-cols-2 lg:grid-cols-3"}`}>
            {products.map((p) => (
              <tr
                role="row"
                id={`san-pham-${p.slug}`}
                key={p.slug}
                className={`grid min-w-0 scroll-mt-40 grid-cols-2 content-start gap-x-3 gap-y-2.5 rounded-[14px] border border-border bg-card p-4 transition-colors duration-150 ${isTable ? "lg:table-row lg:rounded-none lg:border-0 lg:bg-transparent lg:p-0 lg:hover:bg-hover" : "hover:border-border-strong"}`}
              >
                <th role="rowheader" scope="row" className={`col-span-2 min-w-0 text-left font-normal ${cellPadding}`}>
                  <ProductQuickViewButton
                    product={p}
                    className="group flex w-full min-w-0 cursor-pointer items-center gap-3 rounded-lg text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                  >
                    <ProductIcon src={p.iconPath} name={p.name} size={32} />
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-1.5">
                        <span className="truncate text-[14px] font-semibold leading-snug text-foreground transition-colors group-hover:text-accent">
                          {p.name}
                        </span>
                        <span className="shrink-0 rounded-[5px] border border-border bg-surface-subtle px-1.5 py-px font-mono text-[10.5px] font-medium text-muted">
                          {p.kind === "app" ? "App" : "SaaS"}
                        </span>
                      </span>
                      <span className="mt-0.5 block truncate text-[12.5px] leading-snug text-muted">
                        {p.tagline}
                      </span>
                    </span>
                  </ProductQuickViewButton>
                </th>
                {showIdea && (
                  <td role="cell" className={`col-span-2 min-w-0 text-[13px] leading-tight text-muted ${cellPadding}`}>
                    {"idea" in p && (
                      <div className="flex min-w-0 flex-wrap items-center gap-1.5 lg:flex-col lg:items-start lg:gap-1">
                        <Link
                          href={`/y-tuong/${p.idea.slug}#san-pham-${p.slug}`}
                          title={p.idea.title}
                          className="block max-w-full truncate text-[13px] text-foreground/85 transition-colors hover:text-accent hover:underline hover:underline-offset-4 focus-visible:outline-2 focus-visible:outline-accent"
                        >
                          {p.idea.title}
                        </Link>
                        {reportNiches.includes(p.idea.slug) && (
                          <Link
                            href={`/y-tuong/${p.idea.slug}/bao-cao`}
                            aria-label={`Báo cáo thị trường VN ${p.idea.title}`}
                            title="Báo cáo thị trường Việt Nam"
                            className="inline-flex shrink-0 items-center whitespace-nowrap rounded-[5px] border border-border-strong bg-surface-subtle px-1.5 py-0.5 font-mono text-[10px] font-medium text-foreground/80 transition-colors hover:border-foreground/40 hover:text-foreground focus-visible:outline-2 focus-visible:outline-accent"
                          >
                            Báo cáo thị trường VN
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
                <td role="cell" className={`col-span-2 min-w-0 text-[12.5px] leading-tight ${cellPadding} ${p.storeUrls.appStore || p.storeUrls.googlePlay ? "" : isTable ? "sr-only lg:not-sr-only" : "sr-only"}`}>
                  <span aria-hidden="true" className={cardLabel}>Cửa hàng</span>
                  <StoreListings product={p} />
                </td>
                <td role="cell" className={`col-span-2 ${isTable ? "border-t border-border/70 pt-2.5 lg:border-0 lg:px-2.5 lg:py-3" : "border-t border-border/70 pt-2.5"}`}>
                  <div className={`flex flex-wrap items-center gap-1 ${isTable ? "lg:flex-nowrap lg:justify-end" : "justify-between"}`}>
                    <div className="flex items-center gap-1">
                      {renderActions?.(p, { compact: isTable })}
                      <VisitButton product={p} from={from} compact />
                    </div>
                    {p.affiliateUrl && (
                      <span className="rounded-[5px] border border-border bg-surface-subtle px-1.5 py-0.5 font-mono text-[10.5px] text-muted">
                        Tiếp thị
                      </span>
                    )}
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
