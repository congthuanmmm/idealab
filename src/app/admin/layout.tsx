import type { Metadata } from "next";
import Link from "next/link";
import { AdminNav } from "@/components/AdminNav";
import { ClerkSignOutButton } from "@/components/ClerkSignOutButton";
import { requireAdmin } from "@/lib/admin";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Quản trị", robots: { index: false, follow: false } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin("/admin");
  return (
    <div className="oa-frame min-h-[calc(100vh-12rem)] px-4 py-6 sm:px-8 lg:px-12">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
        <div className="flex flex-wrap items-center gap-4">
          <Link href="/" className="text-[15px] font-bold tracking-[-0.025em] text-foreground">
            Ngach<span className="font-mono font-medium text-muted">.app</span>{" "}
            <span className="ml-1 rounded-[5px] border border-border bg-surface-subtle px-1.5 py-0.5 font-mono text-[11px] font-medium text-muted">admin</span>
          </Link>
          <AdminNav />
        </div>
        <div className="flex items-center gap-3 font-mono text-xs text-muted">
          <span>{admin.email}</span>
          <ClerkSignOutButton redirectUrl="/" />
        </div>
      </header>
      {children}
    </div>
  );
}
