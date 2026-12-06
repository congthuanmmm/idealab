"use client";

import Link from "next/link";
import { useEffect } from "react";

export function ProductReportLink({ slug, nicheSlug, name }: { slug: string; nicheSlug: string; name: string }) {
  const href = `/y-tuong/${nicheSlug}/bao-cao`;

  useEffect(() => {
    function followLegacyLink() {
      const hash = window.location.hash;
      if (hash === `#features-table-${slug}` || hash === `#features-card-${slug}`) {
        window.location.replace(href + window.location.search);
      }
    }
    followLegacyLink();
    window.addEventListener("hashchange", followLegacyLink);
    return () => window.removeEventListener("hashchange", followLegacyLink);
  }, [href, slug]);

  return (
    <Link
      href={href}
      prefetch={false}
      aria-label={`Báo cáo thị trường cho ${name}`}
      onClick={(event) => {
        if (window.location.search && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) {
          event.preventDefault();
          window.location.assign(href + window.location.search);
        }
      }}
      className="inline-flex min-h-11 items-center rounded-lg bg-[#8ac0f2] px-3 text-xs font-bold text-slate-950 transition-colors hover:bg-[#acdfff] focus-visible:outline-2 focus-visible:outline-offset-2"
    >
      Báo cáo
    </Link>
  );
}
