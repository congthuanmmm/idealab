import { NextResponse, type NextRequest } from "next/server";
import { getProduct } from "@/lib/content";
import { recordClick, resolveVisit } from "@/lib/redirect";
import { adminClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const visit = resolveVisit(getProduct(slug), req.nextUrl.searchParams.get("from"), req.headers.get("x-vercel-ip-country"));
  if (!visit) return new NextResponse("Not found", { status: 404 });
  const db = adminClient();
  if (db) await recordClick(visit.click, (c) => db.from("clicks").insert(c));
  return NextResponse.redirect(visit.target, { status: 302, headers: { "X-Robots-Tag": "noindex, nofollow" } });
}
