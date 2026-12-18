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
    <nav aria-label="Quản trị" className="flex flex-wrap gap-0.5 rounded-lg border border-border bg-surface-subtle p-0.5 text-[13px]">
      {TABS.map((t) => {
        const active = t.href === "/admin" ? pathname === "/admin" : pathname.startsWith(t.href);
        return (
          <Link
            key={t.href}
            href={t.href}
            aria-current={active ? "page" : undefined}
            className={`inline-flex h-8 items-center rounded-[6px] px-3 font-medium transition-colors duration-150 ${active ? "bg-card font-semibold text-foreground" : "text-muted hover:text-foreground"}`}
          >
            {t.label}
          </Link>
        );
      })}
    </nav>
  );
}
