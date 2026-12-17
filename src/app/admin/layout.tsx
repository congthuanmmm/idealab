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
    <div className="mx-auto max-w-5xl px-4 py-6">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
        <div className="flex flex-wrap items-center gap-4">
          <Link href="/" className="text-lg font-extrabold tracking-tight text-foreground">
            Ngach<span className="text-accent">.app</span> <span className="text-sm font-medium text-muted">quản trị</span>
          </Link>
          <AdminNav />
        </div>
        <div className="flex items-center gap-3 text-sm text-muted">
          <span>{admin.email}</span>
          <ClerkSignOutButton redirectUrl="/" />
        </div>
      </header>
      {children}
    </div>
  );
}
