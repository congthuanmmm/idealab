import type { Product } from "./schema";

export function visitHref(p: Product, from: string): string {
  return `/go/${p.slug}?from=${encodeURIComponent(from)}`;
}

export function visitRel(p: Product): string {
  return p.affiliateUrl ? "sponsored nofollow noopener" : "nofollow noopener";
}
