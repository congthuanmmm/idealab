import { z } from "zod";
import { after } from "next/server";
import { getIdea, listIdeas } from "@/lib/content";
import { getVerifiedUser } from "@/lib/clerk-auth";
import { adminClient } from "@/lib/supabase/server";

const inputSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("filter"),
    platform: z.enum(["app", "saas", "both"]).optional(),
    weeks: z.number().int().positive().max(52).optional(),
    monetization: z.enum(["ads", "iap", "subscription", "one_time"]).optional(),
  }),
  z.object({ action: z.literal("open"), slug: z.string().max(100) }),
]);

const headers = { "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex" };

function record(event: "filter" | "open", ideaSlug: string | null) {
  const db = adminClient();
  if (!db) return;
  after(async () => {
    try {
      const { error } = await db.from("niche_selector_events").insert({ event, idea_slug: ideaSlug });
      if (error) console.error("niche selector event insert failed", error.code);
    } catch {
      console.error("niche selector event insert failed");
    }
  });
}

export async function POST(request: Request) {
  if (!(await getVerifiedUser())) return Response.json({ error: "login_required" }, { status: 401, headers });
  if (request.headers.get("content-type")?.split(";")[0]?.trim().toLowerCase() !== "application/json") {
    return Response.json({ error: "invalid_content_type" }, { status: 415, headers });
  }
  const body = await request.json().catch(() => null);
  const parsed = inputSchema.safeParse(body);
  if (!parsed.success) return Response.json({ error: "invalid_input" }, { status: 400, headers });

  const input = parsed.data;
  if (input.action === "open") {
    if (!getIdea(input.slug)) return Response.json({ error: "not_found" }, { status: 404, headers });
    record("open", input.slug);
    return new Response(null, { status: 204, headers });
  }

  const results = listIdeas()
    .filter((idea) =>
      (!input.platform || idea.platform === input.platform || idea.platform === "both") &&
      (!input.weeks || idea.devTimeWeeks.max <= input.weeks) &&
      (!input.monetization || idea.monetization.includes(input.monetization)),
    )
    .sort((a, b) => a.devTimeWeeks.max - b.devTimeWeeks.max || a.title.localeCompare(b.title, "vi"))
    .map(({ slug, title, platform, monetization, devTimeWeeks }) => ({ slug, title, platform, monetization, devTimeWeeks }));

  record("filter", null);
  return Response.json({ results }, { headers });
}
