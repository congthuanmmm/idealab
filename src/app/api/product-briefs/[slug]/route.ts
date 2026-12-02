import { getProduct } from "@/lib/content";
import { getProductBrief } from "@/lib/product-briefs";
import { getVerifiedUser } from "@/lib/supabase/auth";

export const dynamic = "force-dynamic";

const headers = { "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex" };

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  if (!(await getVerifiedUser())) {
    return Response.json({ error: "unauthorized" }, { status: 401, headers });
  }

  const { slug } = await params;
  if (!getProduct(slug)) {
    return Response.json({ error: "not_found" }, { status: 404, headers });
  }

  return Response.json({ brief: getProductBrief(slug) }, { headers });
}
