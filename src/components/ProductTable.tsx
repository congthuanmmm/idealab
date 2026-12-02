import Link from "next/link";
import type { ProductWithIdea } from "@/lib/content";
import type { Product } from "@/lib/schema";
import { ProductIcon } from "./ProductIcon";
import { ProductFeaturesButton } from "./ProductFeaturesButton";
import { RevenueCell, TrafficCell } from "./Metric";
import { VisitButton } from "./VisitButton";

export function ProductTable({ products, from, showIdea = false }: { products: (Product | ProductWithIdea)[]; from: string; showIdea?: boolean }) {
  return (
    <div className="animate-fade-in overflow-x-auto rounded-xl border border-border bg-card">
      <table className="w-full min-w-[640px] text-left text-sm">
        <thead className="border-b border-border text-xs uppercase tracking-wide text-muted">
          <tr>
            <th className="w-10 px-3 py-3">#</th>
            <th className="px-3 py-3">Sản phẩm</th>
            {showIdea && <th className="px-3 py-3">Ý tưởng</th>}
            <th className="px-3 py-3">Loại</th>
            <th className="px-3 py-3">Traffic/tháng</th>
            <th className="px-3 py-3">Revenue công bố</th>
            <th className="px-3 py-3"></th>
          </tr>
        </thead>
        <tbody>
          {products.map((p, i) => (
            <tr key={p.slug} className="border-b border-border last:border-0 transition-colors hover:bg-hover">
              <td className="px-3 py-3 text-muted">{i + 1}</td>
              <td className="px-3 py-3">
                <div className="flex items-center gap-3">
                  <ProductIcon src={p.iconPath} name={p.name} />
                  <div className="min-w-0">
                    <div className="font-bold">{p.name}</div>
                    <div className="line-clamp-1 max-w-[280px] text-xs text-muted">{p.tagline}</div>
                  </div>
                </div>
              </td>
              {showIdea && "idea" in p && (
                <td className="px-3 py-3 text-xs">
                  <Link href={`/y-tuong/${p.idea.slug}`} className="hover:underline">{p.idea.emoji} {p.idea.title}</Link>
                </td>
              )}
              <td className="px-3 py-3">
                <span className="rounded border border-border px-1.5 py-0.5 text-xs">{p.kind === "app" ? "App" : "SaaS"}</span>
              </td>
              <td className="px-3 py-3"><TrafficCell product={p} /></td>
              <td className="px-3 py-3"><RevenueCell product={p} /></td>
              <td className="px-3 py-3 text-right">
                <div className="flex flex-col items-end gap-2">
                  <VisitButton product={p} from={from} />
                  <ProductFeaturesButton slug={p.slug} name={p.name} from={from} />
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
