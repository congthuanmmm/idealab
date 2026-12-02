import { cookies } from "next/headers";
import type { NextRequest } from "next/server";
import { AUTH_RETURN_COOKIE, authFailure, authOrigin, authRedirect, safeReturnPath } from "@/lib/auth-redirect";
import { authClient } from "@/lib/supabase/auth";

export async function GET(request: NextRequest) {
  const origin = authOrigin(request);
  if (request.nextUrl.origin !== origin) {
    return authRedirect(new URL(request.nextUrl.pathname + request.nextUrl.search, origin));
  }

  const client = await authClient();
  if (!client) return authFailure("Đăng nhập Google chưa được cấu hình.", 503);

  const next = safeReturnPath(request.nextUrl.searchParams.get("next"), origin);
  const { data, error } = await client.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: new URL("/auth/callback", origin).href,
      skipBrowserRedirect: true,
    },
  });
  if (error || !data.url) return authFailure("Không thể bắt đầu đăng nhập Google. Vui lòng thử lại.", 502);

  const cookieStore = await cookies();
  cookieStore.set(AUTH_RETURN_COOKIE, next, {
    httpOnly: true,
    secure: origin.startsWith("https://"),
    sameSite: "lax",
    path: "/auth/callback",
    maxAge: 600,
  });
  return authRedirect(data.url);
}
