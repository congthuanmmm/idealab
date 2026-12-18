import type { Product } from "@/lib/schema";
import { visitHref, visitRel } from "@/lib/links";

export function VisitButton({ product, from, size = "sm", compact = false }: { product: Product; from: string; size?: "sm" | "lg"; compact?: boolean }) {
  const cls = compact ? "size-11 shrink-0 justify-center" : size === "lg" ? "px-4" : "px-3.5";
  return (
    <a
      href={visitHref(product, from)}
      target="_blank"
      rel={visitRel(product)}
      title={`Xem trang ${product.name}`}
      aria-label={`Xem trang ${product.name}${product.affiliateUrl ? " (liên kết tiếp thị)" : ""}, mở tab mới`}
      className={`inline-flex min-h-11 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border border-input bg-card text-sm font-semibold text-foreground transition-[color,border-color,background-color] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-accent hover:bg-accent-soft hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${cls}`}
    >
      {!compact && "Xem trang"} <span aria-hidden="true">↗</span>
    </a>
  );
}
