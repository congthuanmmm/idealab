"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const primary = [
  { href: "/#top-san-pham", label: "Sản phẩm" },
  { href: "/?tab=niches#y-tuong", label: "Ngách" },
  { href: "/top", label: "Xếp hạng" },
  { href: "/cam-nang", label: "Cẩm nang Vibe Code" },
  { href: "/?tab=saved", label: "Đã lưu" },
];
const secondary = [
  { href: "/bat-dau", label: "Bắt đầu" },
  { href: "/phuong-phap", label: "Phương pháp" },
];
const linkStyle = "inline-flex min-h-9 items-center rounded-lg px-2.5 text-[13.5px] text-muted transition-colors duration-150 hover:bg-hover hover:text-foreground focus-visible:outline-2 focus-visible:outline-accent";

function subscribeLocation(update: () => void) {
  window.addEventListener("popstate", update);
  window.addEventListener("catalog-location", update);
  window.addEventListener("hashchange", update);
  return () => {
    window.removeEventListener("popstate", update);
    window.removeEventListener("catalog-location", update);
    window.removeEventListener("hashchange", update);
  };
}

function currentTab() {
  if (location.hash === "#y-tuong") return "niches";
  if (location.hash === "#top-san-pham") return "products";
  return new URLSearchParams(location.search).get("tab") ?? "products";
}

export function HeaderNav() {
  const pathname = usePathname();
  const tab = useSyncExternalStore(subscribeLocation, currentTab, () => "products");
  const renderLink = ({ href, label }: typeof primary[number]) => {
    const destinationTab = href === "/#top-san-pham" ? "products" : href.match(/tab=([a-z]+)/)?.[1];
    const active = destinationTab
      ? (pathname === "/" && (tab === destinationTab || (tab === "discover" && destinationTab === "products"))) || (destinationTab === "niches" && pathname?.startsWith("/y-tuong/"))
      : pathname === href || pathname?.startsWith(href + "/");
    return (
      <Link
        key={href}
        href={href}
        aria-current={active ? "page" : undefined}
        className={`${linkStyle} ${active ? "font-semibold text-foreground" : "font-medium"}`}
      >
        <span className="relative flex items-center gap-1.5">
          {active && <span aria-hidden="true" className="size-1.5 rounded-full bg-accent" />}
          {label}
        </span>
      </Link>
    );
  };
  return (
    <nav aria-label="Điều hướng chính" className="flex items-center gap-0.5 text-sm">
      <div className="hidden items-center gap-0.5 md:flex">{primary.map(renderLink)}</div>
      <details className="group relative" onClick={(event) => {
        if ((event.target as HTMLElement).closest("a")) event.currentTarget.open = false;
      }} onKeyDown={(event) => {
        if (event.key === "Escape" && event.currentTarget.open) {
          event.currentTarget.open = false;
          event.currentTarget.querySelector("summary")?.focus();
        }
      }}>
        <summary className={`${linkStyle} cursor-pointer list-none font-medium [&::-webkit-details-marker]:hidden`} aria-label="Menu điều hướng">
          <span className="md:hidden" aria-hidden="true">☰</span>
          <span className="hidden items-center gap-1 md:inline-flex">
            Thêm
            <svg aria-hidden="true" viewBox="0 0 16 16" className="size-3.5 text-muted" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
              <path d="m4.5 6.5 3.5 3.5 3.5-3.5" />
            </svg>
          </span>
        </summary>
        <div className="absolute left-0 top-full z-40 mt-2 grid w-44 rounded-xl border border-border-strong bg-card p-1 md:left-auto md:right-0">
          <div className="grid md:hidden">{primary.map(renderLink)}</div>
          {secondary.map(renderLink)}
        </div>
      </details>
    </nav>
  );
}
