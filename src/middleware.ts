import { NextResponse, type NextFetchEvent, type NextRequest } from "next/server";
import { clerkMiddleware } from "@clerk/nextjs/server";

const handleClerk = clerkMiddleware();

export function middleware(req: NextRequest, event: NextFetchEvent) {
  if (req.nextUrl.pathname !== "/admin" && !req.nextUrl.pathname.startsWith("/admin/")) {
    return process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY && process.env.CLERK_SECRET_KEY
      ? handleClerk(req, event)
      : NextResponse.next();
  }
  const user = process.env.ADMIN_USER || "admin";
  const pass = process.env.ADMIN_PASSWORD;
  const header = req.headers.get("authorization") || "";
  if (pass && header.startsWith("Basic ")) {
    try {
      const decoded = new TextDecoder().decode(Uint8Array.from(atob(header.slice(6)), (c) => c.charCodeAt(0)));
      const i = decoded.indexOf(":");
      if (i >= 0 && decoded.slice(0, i) === user && decoded.slice(i + 1) === pass) return NextResponse.next();
    } catch {
      // Invalid Basic credentials receive the same challenge as missing credentials.
    }
  }
  return new NextResponse("Cần đăng nhập", { status: 401, headers: { "WWW-Authenticate": 'Basic realm="IdeaLab admin"' } });
}

export const config = {
  matcher: ["/admin/:path*", "/auth/login", "/api/bo-chon-ngach", "/api/product-briefs/:path*"],
};
