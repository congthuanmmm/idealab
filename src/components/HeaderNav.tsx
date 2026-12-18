"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const primary = [
  { href: "/#top-san-pham", label: "Sản phẩm" },
  { href: "/?tab=niches#y-tuong", label: "Ngách" },
  { href: "/cam-nang", label: "Cẩm nang" },
  { href: "/?tab=saved", label: "Đã lưu" },
];
const secondary = [
  { href: "/bat-dau", label: "Bắt đầu" },
  { href: "/phuong-phap", label: "Phương pháp" },
];
const linkStyle = "inline-flex min-h-11 items-center rounded-md px-3 text-muted hover:bg-hover hover:text-foreground focus-visible:outline-2 focus-visible:outline-accent";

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
    return <Link key={href} href={href} aria-current={active ? "page" : undefined} className={`${linkStyle} ${active ? "bg-accent-soft font-semibold text-accent" : ""}`}>{label}</Link>;
  };
  return (
    <nav aria-label="Điều hướng chính" className="col-start-3 row-start-1 flex items-center justify-end gap-1 text-sm font-medium md:col-start-2 md:justify-center">
      <div className="hidden items-center md:flex">{primary.map(renderLink)}</div>
      <details className="group relative" onClick={(event) => {
        if ((event.target as HTMLElement).closest("a")) event.currentTarget.open = false;
      }} onKeyDown={(event) => {
        if (event.key === "Escape" && event.currentTarget.open) {
          event.currentTarget.open = false;
          event.currentTarget.querySelector("summary")?.focus();
        }
      }}>
        <summary className={`${linkStyle} cursor-pointer list-none border border-border px-3 [&::-webkit-details-marker]:hidden`} aria-label="Menu điều hướng">
          <span className="md:hidden" aria-hidden="true">☰</span><span className="hidden md:inline">Thêm</span>
        </summary>
        <div className="absolute right-0 top-full z-40 mt-2 grid w-44 rounded-lg border border-border bg-card p-1 shadow-lg">
          <div className="grid md:hidden">{primary.map(renderLink)}</div>
          {secondary.map(renderLink)}
        </div>
      </details>
    </nav>
  );
}
