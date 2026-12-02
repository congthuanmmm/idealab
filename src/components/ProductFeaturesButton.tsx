"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { loginHref } from "@/lib/auth-links";
import type { ProductBrief } from "@/lib/product-briefs";
import { viDate } from "@/lib/format";

type BriefState =
  | { status: "loading" | "sign-in" | "error" }
  | { status: "ready"; brief: ProductBrief | null };

function BriefContent({ slug, returnTo }: { slug: string; returnTo: string }) {
  const [state, setState] = useState<BriefState>({ status: "loading" });

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      try {
        const response = await fetch(`/api/product-briefs/${encodeURIComponent(slug)}`, {
          signal: controller.signal,
          cache: "no-store",
        });
        if (controller.signal.aborted) return;
        if (response.status === 401) {
          setState({ status: "sign-in" });
          return;
        }
        if (!response.ok) throw new Error("Could not load product brief");
        const { brief }: { brief: ProductBrief | null } = await response.json();
        if (!controller.signal.aborted) setState({ status: "ready", brief });
      } catch {
        if (!controller.signal.aborted) setState({ status: "error" });
      }
    }

    void load();
    return () => controller.abort();
  }, [slug]);

  if (state.status === "loading") return <p role="status" className="text-sm text-muted">Đang tải tính năng…</p>;
  if (state.status === "error") return <p role="status" className="text-sm text-muted">Chưa tải được tính năng. Đóng hộp thoại và thử lại.</p>;
  if (state.status === "sign-in") {
    return (
      <div className="space-y-4 text-sm">
        <p>Đăng nhập để xem tính năng và nguồn xác minh của sản phẩm.</p>
        <Link href={loginHref(window.location.pathname + window.location.search + returnTo)} prefetch={false} className="btn-primary inline-flex rounded-lg bg-foreground px-3 py-2 font-bold text-background dark:border-transparent">
          Đăng nhập bằng Google
        </Link>
      </div>
    );
  }
  if (state.status !== "ready" || !state.brief?.features.length) {
    return <p className="text-sm text-muted">Chưa xác minh được tính năng của sản phẩm này.</p>;
  }

  return (
    <div className="space-y-3 text-sm">
      <ul className="space-y-2.5">
        {state.brief.features.map(({ text, sourceUrl }) => {
          const separator = text.indexOf(" — ");
          return (
            <li key={text} className="rounded-xl border border-border bg-slate-50 p-3.5 dark:bg-slate-800">
              <p className="leading-relaxed">
                {separator < 0 ? text : (
                  <>
                    <strong className="block">{text.slice(0, separator)}</strong>
                    {text.slice(separator + 3)}
                  </>
                )}
              </p>
              <a href={sourceUrl} target="_blank" rel="noopener noreferrer" className="mt-1.5 inline-block text-xs font-semibold text-blue-700 underline underline-offset-2 dark:text-blue-300">
                Nguồn chính thức ↗
              </a>
            </li>
          );
        })}
      </ul>
      <p className="text-xs text-muted">Kiểm tra ngày {viDate(state.brief.checkedAt)}</p>
    </div>
  );
}

export function ProductFeaturesButton({ slug, name, from }: {
  slug: string;
  name: string;
  from: string;
}) {
  const [open, setOpen] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const id = `features-table-${slug}`;

  useEffect(() => {
    function openFromHash() {
      const hash = window.location.hash;
      const legacyCard = from.startsWith("/y-tuong/") && hash === `#features-card-${slug}`;
      if (hash !== `#${id}` && !legacyCard) return;
      const modal = dialog.current;
      if (!modal || modal.open) return;
      window.history.replaceState(window.history.state, "", window.location.pathname + window.location.search);
      modal.showModal();
      setOpen(true);
    }
    openFromHash();
    window.addEventListener("hashchange", openFromHash);
    return () => window.removeEventListener("hashchange", openFromHash);
  }, [from, id, slug]);

  return (
    <>
      <button
        ref={trigger}
        id={id}
        type="button"
        aria-haspopup="dialog"
        aria-label={`Tính năng của ${name}`}
        className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-lg bg-[#8ac0f2] px-3 text-xs font-bold text-slate-950 transition-colors hover:bg-[#acdfff] focus-visible:outline-2 focus-visible:outline-offset-2"
        onClick={() => {
          dialog.current?.showModal();
          setOpen(true);
        }}
      >
        Tính năng
      </button>
      <dialog
        ref={dialog}
        aria-labelledby={`${id}-title`}
        onClose={() => {
          setOpen(false);
          trigger.current?.focus();
        }}
        className="fixed inset-0 m-auto max-h-[80dvh] w-[calc(100%_-_2rem)] max-w-xl overflow-y-auto rounded-2xl border border-slate-300 bg-white p-5 text-left text-slate-900 shadow-2xl backdrop:bg-black/75 dark:border-slate-600 dark:bg-slate-950 dark:text-slate-100"
      >
        <div className="mb-4 flex items-start justify-between gap-3">
          <h3 id={`${id}-title`} className="font-bold">Tính năng của {name}</h3>
          <form method="dialog">
            <button type="submit" className="min-h-11 rounded-md border border-border px-3 text-xs hover:bg-hover">Đóng</button>
          </form>
        </div>
        {open && <BriefContent slug={slug} returnTo={`#${id}`} />}
      </dialog>
    </>
  );
}
