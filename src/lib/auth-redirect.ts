import { type NextRequest, NextResponse } from "next/server";
import { SITE_URL } from "@/lib/site";

export const AUTH_RETURN_COOKIE = "idealab-auth-return";

export function authOrigin(request: NextRequest) {
  return process.env.VERCEL_ENV === "production"
    ? new URL(SITE_URL).origin
    : request.nextUrl.origin;
}

export function safeReturnPath(value: unknown, origin: string) {
  if (typeof value !== "string" || !value.startsWith("/") || value.startsWith("//")) return "/";
  if (value.includes("\\") || /[\x00-\x20\x7f]/u.test(value)) return "/";

  const url = new URL(value, origin);
  if (url.origin !== origin || url.pathname.startsWith("//")) return "/";
  return url.pathname + url.search + url.hash;
}

export function authRedirect(url: string | URL, status = 303) {
  return NextResponse.redirect(url, { status, headers: { "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex" } });
}

export function authFailure(message: string, status: number) {
  return new NextResponse(message, {
    status,
    headers: { "Cache-Control": "private, no-store", "Content-Type": "text/plain; charset=utf-8", "X-Robots-Tag": "noindex" },
  });
}
