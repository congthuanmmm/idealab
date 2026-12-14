"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV_ITEMS = [
  { href: "/bat-dau", label: "Bắt đầu", match: (p: string) => p === "/bat-dau" },
  { href: "/#y-tuong", label: "Ý tưởng", match: (p: string) => p.startsWith("/y-tuong") },
  { href: "/#top-san-pham", label: "Sản phẩm", match: () => false },
  { href: "/cam-nang", label: "Cẩm nang Vibe Code", match: (p: string) => p.startsWith("/cam-nang") },
  { href: "/phuong-phap", label: "Phương pháp", match: (p: string) => p === "/phuong-phap" },
];

export function HeaderNav() {
  const pathname = usePathname() ?? "/";

  return (
    <nav
      aria-label="Điều hướng chính"
      className="col-span-2 row-start-2 -mx-4 flex flex-nowrap items-center gap-x-5 overflow-x-auto whitespace-nowrap px-4 text-sm font-medium [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:col-span-1 lg:col-start-2 lg:row-start-1 lg:mx-0 lg:justify-end lg:overflow-visible lg:px-0"
    >
      {NAV_ITEMS.map((item) => {
        const active = item.match(pathname);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={`inline-flex min-h-11 shrink-0 items-center transition-colors duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              active
                ? "font-semibold text-accent"
                : "text-muted hover:text-foreground"
            }`}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
