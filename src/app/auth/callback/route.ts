import { cookies } from "next/headers";
import type { NextRequest } from "next/server";
import { AUTH_RETURN_COOKIE, authFailure, authOrigin, authRedirect, safeReturnPath } from "@/lib/auth-redirect";
import { authClient } from "@/lib/supabase/auth";

export async function GET(request: NextRequest) {
  const origin = authOrigin(request);
  const cookieStore = await cookies();
  const next = safeReturnPath(cookieStore.get(AUTH_RETURN_COOKIE)?.value, origin);
  cookieStore.set(AUTH_RETURN_COOKIE, "", {
    path: "/auth/callback",
    httpOnly: true,
    secure: origin.startsWith("https://"),
    sameSite: "lax",
    maxAge: 0,
  });

  const code = request.nextUrl.searchParams.get("code");
  if (!code) return authRedirect(new URL(next, origin));

  const client = await authClient();
  if (!client) return authFailure("Đăng nhập Google chưa được cấu hình.", 503);

  const { error } = await client.auth.exchangeCodeForSession(code);
  if (error) return authFailure("Phiên đăng nhập hết hạn hoặc không hợp lệ. Hãy quay lại trang trước và thử lại.", 400);

  return authRedirect(new URL(next, origin));
}
