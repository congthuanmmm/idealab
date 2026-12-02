import type { NextRequest } from "next/server";
import { authFailure, authOrigin, authRedirect, safeReturnPath } from "@/lib/auth-redirect";
import { authClient } from "@/lib/supabase/auth";

export async function POST(request: NextRequest) {
  const origin = authOrigin(request);
  if (request.headers.get("origin") !== origin) return authFailure("Yêu cầu đăng xuất không hợp lệ.", 403);

  const form = await request.formData().catch(() => null);
  if (!form) return authFailure("Yêu cầu đăng xuất không hợp lệ.", 400);

  const client = await authClient();
  if (client) {
    const { error } = await client.auth.signOut({ scope: "local" });
    if (error) return authFailure("Không thể đăng xuất. Vui lòng thử lại.", 502);
  }

  return authRedirect(new URL(safeReturnPath(form.get("next"), origin), origin));
}
