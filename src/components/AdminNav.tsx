"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  { href: "/admin", label: "Tổng quan" },
  { href: "/admin/nguoi-dung", label: "Người dùng" },
  { href: "/admin/clicks", label: "Click" },
  { href: "/admin/noi-dung", label: "Nội dung" },
];

export function AdminNav() {
  const pathname = usePathname() ?? "/admin";
  return (
    <nav aria-label="Quản trị" className="flex flex-wrap gap-1 rounded-lg bg-surface-subtle p-1 text-sm">
      {TABS.map((t) => {
        const active = t.href === "/admin" ? pathname === "/admin" : pathname.startsWith(t.href);
        return (
          <Link
            key={t.href}
            href={t.href}
            aria-current={active ? "page" : undefined}
            className={`inline-flex min-h-9 items-center rounded-md px-3.5 font-medium transition-colors duration-200 ${active ? "bg-card font-semibold text-foreground shadow-xs" : "text-muted hover:text-foreground"}`}
          >
            {t.label}
          </Link>
        );
      })}
    </nav>
  );
}
