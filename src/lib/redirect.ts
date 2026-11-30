import type { ProductWithIdea } from "./content";

export type ClickRecord = {
  product_slug: string;
  idea_slug: string;
  referrer_path: string | null;
  country: string | null;
  is_affiliate: boolean;
};

export function resolveVisit(product: ProductWithIdea | undefined, from: string | null, country: string | null) {
  if (!product) return null;
  const target = product.affiliateUrl ?? product.homepageUrl;
  const click: ClickRecord = {
    product_slug: product.slug,
    idea_slug: product.idea.slug,
    referrer_path: from && from.startsWith("/") ? from.slice(0, 200) : null,
    country,
    is_affiliate: Boolean(product.affiliateUrl),
  };
  return { target, click };
}

export async function recordClick(click: ClickRecord, insert: (c: ClickRecord) => PromiseLike<{ error: unknown }>) {
  try {
    const { error } = await insert(click);
    if (error) console.error("click insert failed", error);
  } catch (e) {
    console.error("click insert threw", e);
  }
}
