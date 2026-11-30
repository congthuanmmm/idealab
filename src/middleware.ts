import { NextResponse, type NextRequest } from "next/server";

export function middleware(req: NextRequest) {
  const user = process.env.ADMIN_USER || "admin";
  const pass = process.env.ADMIN_PASSWORD;
  const header = req.headers.get("authorization") || "";
  if (pass && header.startsWith("Basic ")) {
    const [u, p] = atob(header.slice(6)).split(":");
    if (u === user && p === pass) return NextResponse.next();
  }
  return new NextResponse("Cần đăng nhập", { status: 401, headers: { "WWW-Authenticate": 'Basic realm="IdeaLab admin"' } });
}

export const config = { matcher: ["/admin/:path*"] };
