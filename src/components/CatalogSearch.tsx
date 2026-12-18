"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";

export type CatalogSearchResult = { title: string; subtitle: string; href: string };

export function normalizeSearch(value: string) {
  return value.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replace(/đ/g, "d").trim();
}

export function matchesSearch(query: string, ...values: string[]) {
  const haystack = normalizeSearch(values.join(" "));
  return query.split(/\s+/).every((word) => haystack.includes(word));
}

export function CatalogSearch({
  query, onChange, niches, products,
}: {
  query: string;
  onChange: (value: string) => void;
  niches: CatalogSearchResult[];
  products: CatalogSearchResult[];
}) {
  const input = useRef<HTMLInputElement>(null);
  const id = useId();
  const [focused, setFocused] = useState(false);
  const [active, setActive] = useState(-1);
  const results = [...niches, ...products];
  const expanded = focused && normalizeSearch(query) !== "" && results.length > 0;
  const activeResult = expanded ? results[active] : undefined;

  useEffect(() => {
    if (activeResult) document.getElementById(`${id}-${active}`)?.scrollIntoView({ block: "nearest" });
  }, [active, id, activeResult]);

  useEffect(() => {
    function focusSearch(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        input.current?.focus();
        input.current?.select();
        setFocused(true);
      }
    }
    window.addEventListener("keydown", focusSearch);
    return () => window.removeEventListener("keydown", focusSearch);
  }, []);

  return (
    <div
      className="relative mt-5 max-w-xl"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setFocused(false);
          setActive(-1);
        }
      }}
    >
      <div className="flex h-11 items-center gap-2.5 rounded-[10px] border border-border-strong bg-card px-3.5 transition-colors duration-150 focus-within:border-accent focus-within:ring-2 focus-within:ring-accent/15">
        <svg aria-hidden="true" viewBox="0 0 20 20" className="size-4 shrink-0 text-muted" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round">
          <circle cx="9" cy="9" r="5.5" />
          <path d="m13.5 13.5 3.5 3.5" />
        </svg>
        <input
          ref={input}
          role="combobox"
          aria-label="Tìm ngách hoặc sản phẩm"
          aria-autocomplete="list"
          aria-expanded={expanded}
          aria-controls={expanded ? id : undefined}
          aria-activedescendant={activeResult ? `${id}-${active}` : undefined}
          value={query}
          onFocus={() => setFocused(true)}
          onClick={() => setFocused(true)}
          onChange={(event) => {
            onChange(event.target.value);
            setFocused(true);
            setActive(-1);
          }}
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              setFocused(false);
              setActive(-1);
            } else if (results.length && (event.key === "ArrowDown" || event.key === "ArrowUp")) {
              event.preventDefault();
              setFocused(true);
              setActive((index) => event.key === "ArrowDown"
                ? (index + 1) % results.length
                : index <= 0 ? results.length - 1 : index - 1);
            } else if (event.key === "Enter" && expanded) {
              event.preventDefault();
              document.getElementById(`${id}-${Math.max(active, 0)}`)?.click();
            }
          }}
          placeholder="Tìm theo tên sản phẩm, ngách hoặc từ khóa…"
          className="h-full w-full bg-transparent text-[14px] text-foreground outline-none placeholder:text-muted"
        />
        {query ? (
          <button type="button" onClick={() => { onChange(""); setActive(-1); input.current?.focus(); }} className="h-7 shrink-0 cursor-pointer rounded-md px-2 text-xs font-medium text-muted hover:bg-hover hover:text-foreground">
            Xóa
          </button>
        ) : (
          <kbd className="hidden shrink-0 rounded-[5px] border border-border bg-surface-subtle px-1.5 py-0.5 font-mono text-[11px] text-muted sm:block">⌘K</kbd>
        )}
      </div>
      {expanded && (
        <div id={id} role="listbox" aria-label="Kết quả tìm kiếm" className="absolute z-30 mt-2 max-h-[60vh] w-full overflow-auto rounded-[12px] border border-border-strong bg-card p-1.5">
          {[{ label: "Ngách", entries: niches, offset: 0 }, { label: "Sản phẩm", entries: products, offset: niches.length }].map(({ label, entries, offset }) => (
            entries.length > 0 && (
              <div key={label} role="group" aria-label={label} className="mb-1 last:mb-0">
                <div aria-hidden="true" className="oa-label px-2.5 py-1.5">{label}</div>
                {entries.map((result, index) => (
                  <Link
                    key={result.href}
                    id={`${id}-${offset + index}`}
                    role="option"
                    aria-selected={active === offset + index}
                    tabIndex={-1}
                    href={result.href}
                    className="block rounded-lg px-2.5 py-2 text-[13.5px] transition-colors hover:bg-hover aria-selected:bg-hover"
                    onClick={() => { setFocused(false); setActive(-1); }}
                  >
                    <span className="block font-semibold text-foreground">{result.title}</span>
                    <span className="block truncate text-xs text-muted">{result.subtitle}</span>
                  </Link>
                ))}
              </div>
            )
          ))}
        </div>
      )}
    </div>
  );
}
