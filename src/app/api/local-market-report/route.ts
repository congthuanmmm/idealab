import type { NextRequest } from "next/server";
import { getMarketReport } from "@/lib/market-reports";

export const dynamic = "force-dynamic";

export function GET(request: NextRequest) {
  const headers = { "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex" };
  const local = ["localhost", "127.0.0.1", "[::1]"].includes(request.nextUrl.hostname);
  if (process.env.NODE_ENV !== "development" || process.env.NEXT_PUBLIC_NGACH_REPORT_PREVIEW !== "1" || !local) {
    return Response.json({ error: "not_found" }, { status: 404, headers });
  }
  return Response.json({ report: getMarketReport(request.nextUrl.searchParams.get("niche") ?? "") }, { headers });
}
