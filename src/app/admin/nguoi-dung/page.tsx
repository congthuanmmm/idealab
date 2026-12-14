import { requireAdmin } from "@/lib/admin";
import { DataTable, Notice } from "@/components/AdminUi";
import { loadUsers } from "@/lib/admin-data";

const fmt = (ms: number | null) => (ms ? new Date(ms).toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" }) : "Chưa có");

export default async function UsersPage({ searchParams }: { searchParams: Promise<{ q?: string | string[] }> }) {
  await requireAdmin("/admin");
  const { q } = await searchParams;
  const query = (typeof q === "string" ? q : "").trim().slice(0, 100);
  const res = await loadUsers(query);

  return (
    <main>
      <h1 className="mt-6 text-2xl font-extrabold tracking-[-0.03em] text-foreground">Người dùng</h1>
      <form className="mt-4 flex gap-2" role="search">
        <input
          name="q"
          defaultValue={query}
          placeholder="Tìm theo email hoặc tên"
          aria-label="Tìm người dùng"
          className="min-h-11 w-full max-w-sm rounded-lg border border-input bg-card px-3 text-sm outline-none focus:border-accent"
        />
        <button type="submit" className="min-h-11 rounded-lg bg-accent px-4 text-sm font-semibold text-accent-foreground hover:bg-accent-hover">Tìm</button>
      </form>
      {!res.ok ? (
        <div className="mt-6"><Notice>Không đọc được Clerk: {res.error}</Notice></div>
      ) : (
        <>
          <p className="mt-4 text-sm text-muted">{res.data.total} tài khoản{query ? ` khớp "${query}"` : ""}. Hiển thị tối đa {res.data.rows.length}, mới nhất trước.</p>
          <div className="mt-3">
            <DataTable head={["Email", "Tên", "Đăng ký", "Đăng nhập gần nhất"]}>
              {res.data.rows.map((u) => (
                <tr key={u.id} className="border-t border-border">
                  <td className="p-3 font-medium text-foreground">{u.email || "(không có email)"}</td>
                  <td className="p-3 text-muted">{u.name || "-"}</td>
                  <td className="p-3 tabular-nums text-muted">{fmt(u.createdAt)}</td>
                  <td className="p-3 tabular-nums text-muted">{fmt(u.lastSignInAt)}</td>
                </tr>
              ))}
            </DataTable>
          </div>
        </>
      )}
    </main>
  );
}
