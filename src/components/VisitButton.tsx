import type { Product } from "@/lib/schema";
import { visitHref, visitRel } from "@/lib/links";

export function VisitButton({ product, from, size = "sm", compact = false }: { product: Product; from: string; size?: "sm" | "lg"; compact?: boolean }) {
  const cls = compact ? "size-7 shrink-0 justify-center rounded-lg" : size === "lg" ? "h-10 px-4 rounded-[10px]" : "h-9 px-3.5 rounded-lg";
  return (
    <a
      href={visitHref(product, from)}
      target="_blank"
      rel={visitRel(product)}
      title={`Xem trang ${product.name}`}
      aria-label={`Xem trang ${product.name}${product.affiliateUrl ? " (liên kết tiếp thị)" : ""}, mở tab mới`}
      className={`inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap border border-border bg-card text-[13px] font-medium text-muted transition-colors duration-150 hover:border-border-strong hover:bg-hover hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${cls}`}
    >
      {!compact && <span className="font-semibold text-foreground">Xem trang</span>}
      <span aria-hidden="true" className="text-[13px]">↗</span>
    </a>
  );
}
