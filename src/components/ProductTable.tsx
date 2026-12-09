import Link from "next/link";
import type { ProductWithIdea } from "@/lib/content";
import type { Product } from "@/lib/schema";
import { ProductIcon } from "./ProductIcon";
import { RevenueCell, TrafficCell } from "./Metric";
import { VisitButton } from "./VisitButton";

export function ProductTable({
  products,
  from,
  showIdea = false,
}: {
  products: (Product | ProductWithIdea)[];
  from: string;
  nicheSlug?: string;
  showIdea?: boolean;
}) {
  return (
    <div>
      {products.some((p) => p.affiliateUrl) && (
        <p className="mb-3 text-sm text-muted">
          Ngach.app có thể nhận hoa hồng từ các liên kết được đánh dấu Tiếp thị.
        </p>
      )}
      <div className="md:overflow-hidden md:rounded-xl md:border md:border-border md:bg-card">
        <table role="table" aria-label="So sánh sản phẩm" className="block w-full text-left text-sm md:table">
          <thead role="rowgroup" className="sr-only border-b border-border bg-surface-subtle/60 text-sm text-muted md:not-sr-only">
            <tr role="row">
              <th scope="col" className="w-12 px-3 py-3 text-center font-medium" aria-label="Xếp hạng">
                #
              </th>
              <th scope="col" className="px-3 py-3 font-medium">
                Sản phẩm
              </th>
              {showIdea && (
                <th scope="col" className="px-3 py-3 font-medium">
                  Ngách
                </th>
              )}
              <th scope="col" className="px-3 py-3 font-medium">
                {products.some((product) => product.traffic?.unit === "installs")
                  ? "Truy cập / cài đặt"
                  : "Lượt truy cập"}
              </th>
              <th scope="col" className="px-3 py-3 font-medium">
                Doanh thu công bố
              </th>
              <th scope="col" className="px-3 py-3 text-right font-medium">
                Liên kết
              </th>
            </tr>
          </thead>
          <tbody role="rowgroup" className="grid gap-3 md:table-row-group">
            {products.map((p, index) => (
              <tr
                role="row"
                key={p.slug}
                className="relative grid min-w-0 grid-cols-2 gap-3 rounded-xl border border-border bg-card p-4 transition-colors duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] md:static md:table-row md:rounded-none md:border-0 md:border-b md:bg-transparent md:p-0 md:last:border-b-0 md:hover:bg-hover"
              >
                <td
                  role="cell"
                  className="absolute right-4 top-4 min-w-6 text-center tabular-nums md:static md:px-3 md:py-3.5"
                >
                  <span className="sr-only">Hạng {index + 1}</span>
                  <span
                    aria-hidden="true"
                    className={`text-sm font-bold ${index < 3 ? "text-accent" : "text-muted"}`}
                  >
                    {index + 1}
                  </span>
                </td>
                <td role="cell" className="col-span-2 min-w-0 pr-8 md:px-3 md:py-3.5">
                  <div className="flex items-start gap-3">
                    <ProductIcon src={p.iconPath} name={p.name} />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-baseline gap-x-2">
                        <span className="text-base font-semibold text-foreground">{p.name}</span>
                        <span className="text-sm text-muted">· {p.kind === "app" ? "App" : "SaaS"}</span>
                      </div>
                      <p className="mt-0.5 max-w-[28ch] text-sm leading-snug text-muted">{p.tagline}</p>
                      {!showIdea && (p.storeUrls.appStore || p.storeUrls.googlePlay) && (
                        <div className="mt-1 flex flex-wrap gap-x-3 text-sm text-muted [&>a]:inline-flex [&>a]:min-h-9 [&>a]:items-center [&>a]:underline [&>a]:underline-offset-2 [&>a]:hover:text-foreground">
                          {p.storeUrls.appStore && (
                            <a href={p.storeUrls.appStore} target="_blank" rel="nofollow noopener">
                              App Store
                            </a>
                          )}
                          {p.storeUrls.googlePlay && (
                            <a href={p.storeUrls.googlePlay} target="_blank" rel="nofollow noopener">
                              Google Play
                            </a>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </td>
                {showIdea && "idea" in p && (
                  <td role="cell" className="col-span-2 text-sm text-muted md:px-3 md:py-3.5">
                    <Link
                      href={`/y-tuong/${p.idea.slug}`}
                      className="transition-colors duration-200 hover:text-accent hover:underline hover:underline-offset-4"
                    >
                      {p.idea.title}
                    </Link>
                  </td>
                )}
                <td role="cell" className="border-t border-border pt-3 tabular-nums md:border-0 md:px-3 md:py-3.5">
                  <span aria-hidden="true" className="mb-1 block text-sm text-muted md:hidden">
                    {p.traffic?.unit === "installs" ? "Lượt cài đặt" : "Lượt truy cập"}
                  </span>
                  <TrafficCell product={p} />
                </td>
                <td role="cell" className="border-t border-border pt-3 tabular-nums md:border-0 md:px-3 md:py-3.5">
                  <span aria-hidden="true" className="mb-1 block text-sm text-muted md:hidden">
                    Doanh thu công bố
                  </span>
                  <RevenueCell product={p} />
                </td>
                <td role="cell" className="col-span-2 md:px-3 md:py-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 md:flex-col md:items-end">
                    <VisitButton product={p} from={from} />
                    {p.affiliateUrl && <span className="text-sm text-muted">Tiếp thị</span>}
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
