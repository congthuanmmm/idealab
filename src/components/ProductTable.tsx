import Link from "next/link";
import type { ProductWithIdea } from "@/lib/content";
import type { Product } from "@/lib/schema";
import { ProductIcon } from "./ProductIcon";
import { ProductReportLink } from "./ProductReportLink";
import { RevenueCell, TrafficCell } from "./Metric";
import { VisitButton } from "./VisitButton";

const rankMedals = ["🥇", "🥈", "🥉"];

export function ProductTable({ products, from, nicheSlug, showIdea = false }: { products: (Product | ProductWithIdea)[]; from: string; nicheSlug?: string; showIdea?: boolean }) {
  return (
    <div>
      {products.some((p) => p.affiliateUrl) && (
        <p className="mb-3 text-xs leading-relaxed text-muted">Ngach.app có thể nhận hoa hồng từ các liên kết được đánh dấu Tiếp thị.</p>
      )}
      <div className="md:rounded-xl md:border md:border-border md:bg-card">
        <table role="table" aria-label="So sánh sản phẩm" className="block w-full text-left text-sm md:table">
          <thead role="rowgroup" className="sr-only border-b border-border text-xs text-muted md:not-sr-only">
            <tr role="row">
              <th scope="col" className="w-12 px-3 py-3 text-center" aria-label="Xếp hạng">#</th>
              <th scope="col" className="px-3 py-3">Sản phẩm</th>
              {showIdea && <th scope="col" className="px-3 py-3">Ngách</th>}
              <th scope="col" className="px-3 py-3">{products.some((product) => product.traffic?.unit === "installs") ? "Truy cập / cài đặt" : "Lượt truy cập"}</th>
              <th scope="col" className="px-3 py-3">Doanh thu công bố</th>
              <th scope="col" className="px-3 py-3 text-right">Xem sản phẩm</th>
            </tr>
          </thead>
          <tbody role="rowgroup" className="grid gap-3 md:table-row-group">
            {products.map((p, index) => (
              <tr role="row" key={p.slug} className="relative grid min-w-0 grid-cols-2 gap-3 rounded-xl border border-border bg-card p-3.5 md:static md:table-row md:rounded-none md:border-0 md:border-b md:bg-transparent md:p-0 md:last:border-b-0 md:hover:bg-hover">
                <td role="cell" className="absolute right-3.5 top-3.5 min-w-6 text-center font-bold tabular-nums md:static md:px-3 md:py-3">
                  <span className="sr-only">Hạng {index + 1}</span>
                  <span aria-hidden="true" className={index < rankMedals.length ? "text-xl" : "text-sm"}>{rankMedals[index] ?? index + 1}</span>
                </td>
                <td role="cell" className="col-span-2 min-w-0 pr-9 md:px-3 md:py-3">
                  <div className="flex items-start gap-3">
                    <ProductIcon src={p.iconPath} name={p.name} />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold">{p.name}</span>
                        <span className="rounded border border-border px-1.5 py-0.5 text-[11px] text-muted">{p.kind === "app" ? "App" : "SaaS"}</span>
                      </div>
                      <div className="mt-1 max-w-[280px] text-xs leading-relaxed text-muted">{p.tagline}</div>
                      {!showIdea && (p.storeUrls.appStore || p.storeUrls.googlePlay) && (
                        <div className="mt-1 flex flex-wrap gap-x-3 text-xs text-muted [&>a]:inline-flex [&>a]:min-h-9 [&>a]:items-center [&>a]:underline">
                          {p.storeUrls.appStore && <a href={p.storeUrls.appStore} target="_blank" rel="nofollow noopener">App Store</a>}
                          {p.storeUrls.googlePlay && <a href={p.storeUrls.googlePlay} target="_blank" rel="nofollow noopener">Google Play</a>}
                        </div>
                      )}
                    </div>
                  </div>
                </td>
                {showIdea && "idea" in p && (
                  <td role="cell" className="col-span-2 text-xs text-muted md:px-3 md:py-3">
                    <Link href={`/y-tuong/${p.idea.slug}`} className="hover:underline">{p.idea.title}</Link>
                  </td>
                )}
                <td role="cell" className="border-t border-border pt-2.5 tabular-nums md:border-0 md:px-3 md:py-3">
                  <span aria-hidden="true" className="mb-1 block text-xs text-muted md:hidden">{p.traffic?.unit === "installs" ? "Lượt cài đặt" : "Lượt truy cập"}</span>
                  <TrafficCell product={p} />
                </td>
                <td role="cell" className="border-t border-border pt-2.5 tabular-nums md:border-0 md:px-3 md:py-3">
                  <span aria-hidden="true" className="mb-1 block text-xs text-muted md:hidden">Doanh thu công bố</span>
                  <RevenueCell product={p} />
                </td>
                <td role="cell" className="col-span-2 md:px-3 md:py-3">
                  <div className="grid grid-cols-2 gap-2 [&>*]:justify-center md:flex md:flex-col md:items-end">
                    <VisitButton product={p} from={from} />
                    {("idea" in p || nicheSlug) && (
                      <ProductReportLink slug={p.slug} name={p.name} nicheSlug={"idea" in p ? p.idea.slug : nicheSlug!} />
                    )}
                    {p.affiliateUrl && <span className="col-span-2 text-right text-xs text-muted">Tiếp thị</span>}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
