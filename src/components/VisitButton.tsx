import type { Product } from "@/lib/schema";
import { visitHref, visitRel } from "@/lib/links";

export function VisitButton({ product, from, size = "sm" }: { product: Product; from: string; size?: "sm" | "lg" }) {
  const cls =
    size === "lg"
      ? "px-4 text-sm"
      : "px-3 text-xs";
  return (
    <a
      href={visitHref(product, from)}
      target="_blank"
      rel={visitRel(product)}
      aria-label={`Xem trang ${product.name}${product.affiliateUrl ? " (liên kết tiếp thị)" : ""}, mở tab mới`}
      className={`inline-flex min-h-11 cursor-pointer items-center gap-1 whitespace-nowrap rounded-lg bg-[#ecebf2] font-bold text-slate-950 transition-colors hover:bg-[#f7f6fa] focus-visible:outline-2 focus-visible:outline-offset-2 ${cls}`}
    >
      Xem trang <span aria-hidden>↗</span>
    </a>
  );
}
