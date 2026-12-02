import { after, NextResponse, type NextRequest } from "next/server";
import { getProduct } from "@/lib/content";
import { recordClick, resolveVisit } from "@/lib/redirect";
import { adminClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = getProduct(slug);
  let from = req.nextUrl.searchParams.get("from");
  const referrer = req.headers.get("referer");
  if (product && referrer && URL.canParse(referrer)) {
    const url = new URL(referrer);
    if (url.origin === req.nextUrl.origin && url.pathname === `/y-tuong/${product.idea.slug}` && url.searchParams.get("nguon") === "bo-chon-ngach") {
      from = `${url.pathname}?nguon=bo-chon-ngach`;
    }
  }
  const visit = resolveVisit(product, from, req.headers.get("x-vercel-ip-country"));
  if (!visit) return new NextResponse("Not found", { status: 404 });
  const db = adminClient();
  if (db) after(() => recordClick(visit.click, (c) => db.from("clicks").insert(c)));
  return NextResponse.redirect(visit.target, { status: 302, headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow" } });
}
