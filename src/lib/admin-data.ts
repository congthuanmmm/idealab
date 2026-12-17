import { clerkClient } from "@clerk/nextjs/server";
import { adminClient } from "./supabase/server";
import { aggregateClicks, aggregateSelector, type ClickRow, type SelectorRow } from "./admin-stats";

export type Loaded<T> = { ok: true; data: T } | { ok: false; error: string };

const fail = (e: unknown): { ok: false; error: string } => ({ ok: false, error: e instanceof Error ? e.message : "Không đọc được dữ liệu." });
const VN_OFFSET = 7 * 36e5;

export const startOfVnDay = (now = Date.now(), daysBack = 0) => Math.floor((now + VN_OFFSET) / 864e5) * 864e5 - VN_OFFSET - daysBack * 864e5;

async function fetchAll<T>(table: string, columns: string, since: number | null): Promise<T[]> {
  const db = adminClient();
  if (!db) throw new Error("Chưa cấu hình SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY.");
  const rows: T[] = [];
  const PAGE = 1000;
  for (let from = 0; ; from += PAGE) {
    let q = db.from(table).select(columns).order("id").range(from, from + PAGE - 1);
    if (since) q = q.gte("created_at", new Date(since).toISOString());
    const { data, error } = await q;
    if (error) throw new Error(error.message);
    rows.push(...((data ?? []) as T[]));
    if (!data || data.length < PAGE) break;
  }
  return rows;
}

export async function loadClicks(days: number | null): Promise<Loaded<ReturnType<typeof aggregateClicks>>> {
  try {
    const since = days ? Date.now() - days * 864e5 : null;
    return { ok: true, data: aggregateClicks(await fetchAll<ClickRow>("clicks", "product_slug,idea_slug,referrer_path,country,is_affiliate", since)) };
  } catch (e) {
    return fail(e);
  }
}

export async function loadSelector(days: number | null): Promise<Loaded<ReturnType<typeof aggregateSelector>>> {
  try {
    const since = days ? Date.now() - days * 864e5 : null;
    return { ok: true, data: aggregateSelector(await fetchAll<SelectorRow>("niche_selector_events", "event,idea_slug", since)) };
  } catch (e) {
    return fail(e);
  }
}

export type UserSummary = { total: number; today: number; week: number };

export async function loadUserSummary(): Promise<Loaded<UserSummary>> {
  try {
    const users = (await clerkClient()).users;
    const countSince = async (createdAtAfter: number) => (await users.getUserList({ createdAtAfter, limit: 1 })).totalCount;
    const [total, today, week] = await Promise.all([users.getCount(), countSince(startOfVnDay()), countSince(startOfVnDay(Date.now(), 6))]);
    return { ok: true, data: { total, today, week } };
  } catch (e) {
    return fail(e);
  }
}

export type UserRow = { id: string; email: string; name: string; createdAt: number; lastSignInAt: number | null };

export async function loadUsers(query: string, limit = 50): Promise<Loaded<{ rows: UserRow[]; total: number }>> {
  try {
    const { data, totalCount } = await (await clerkClient()).users.getUserList({ limit, orderBy: "-created_at", query: query || undefined });
    const rows = data.map((u) => ({
      id: u.id,
      email: u.primaryEmailAddress?.emailAddress ?? u.emailAddresses[0]?.emailAddress ?? "",
      name: [u.firstName, u.lastName].filter(Boolean).join(" "),
      createdAt: u.createdAt,
      lastSignInAt: u.lastSignInAt,
    }));
    return { ok: true, data: { rows, total: totalCount } };
  } catch (e) {
    return fail(e);
  }
}
