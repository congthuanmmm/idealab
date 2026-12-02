import type { NextRequest } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { authFailure, authOrigin, authRedirect, safeReturnPath } from "@/lib/auth-redirect";

export async function GET(request: NextRequest) {
  const origin = authOrigin(request);
  if (request.nextUrl.origin !== origin) {
    return authRedirect(new URL(request.nextUrl.pathname + request.nextUrl.search, origin));
  }

  if (!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY || !process.env.CLERK_SECRET_KEY) {
    return authFailure("Đăng nhập Google chưa được cấu hình.", 503);
  }
  const next = safeReturnPath(request.nextUrl.searchParams.get("next"), origin);
  const returnBackUrl = new URL(next, origin).href;
  const session = await auth();
  return session.userId ? authRedirect(returnBackUrl) : session.redirectToSignIn({ returnBackUrl });
}
