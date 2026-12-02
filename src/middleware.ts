import { NextResponse, type NextRequest } from "next/server";

export function middleware(req: NextRequest) {
  const user = process.env.ADMIN_USER || "admin";
  const pass = process.env.ADMIN_PASSWORD;
  const header = req.headers.get("authorization") || "";
  if (pass && header.startsWith("Basic ")) {
    const decoded = new TextDecoder().decode(Uint8Array.from(atob(header.slice(6)), (c) => c.charCodeAt(0)));
    const i = decoded.indexOf(":");
    if (i >= 0 && decoded.slice(0, i) === user && decoded.slice(i + 1) === pass) return NextResponse.next();
  }
  return new NextResponse("Cần đăng nhập", { status: 401, headers: { "WWW-Authenticate": 'Basic realm="IdeaLab admin"' } });
}

export const config = { matcher: ["/admin/:path*"] };
