import type { Product } from "@/lib/schema";
import { visitHref, visitRel } from "@/lib/links";

export function VisitButton({ product, from, size = "sm" }: { product: Product; from: string; size?: "sm" | "lg" }) {
  const cls =
    size === "lg"
      ? "px-4 py-2 text-sm"
      : "px-3 py-1 text-xs";
  return (
    <a
      href={visitHref(product, from)}
      target="_blank"
      rel={visitRel(product)}
      className={`inline-flex items-center gap-1 whitespace-nowrap btn-primary rounded-md bg-foreground font-bold text-background transition hover:opacity-85 active:scale-95 ${cls}`}
    >
      Visit Site <span aria-hidden>↗</span>
    </a>
  );
}
