"use client";

import { useState, type FormEvent } from "react";
import { ClerkSignOutButton } from "@/components/ClerkSignOutButton";
import { loginHref } from "@/lib/auth-links";
import { MONETIZATION_VI, PLATFORM_VI } from "@/lib/format";
import type { Idea } from "@/lib/schema";

type Niche = Pick<Idea, "slug" | "title" | "platform" | "monetization" | "devTimeWeeks">;

const endpoint = "/api/bo-chon-ngach";
const sectionId = "bo-chon-ngach";
const fieldClass =
  "mt-1.5 min-h-11 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

export function NicheSelector({ articlePath, intro }: { articlePath: string; intro: string }) {
  const [results, setResults] = useState<Niche[] | null>(null);
  const [status, setStatus] = useState<"idle" | "loading" | "login" | "error">("idle");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const weeks = fields.get("weeks");
    setStatus("loading");
    setResults(null);
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "filter",
          platform: fields.get("platform") || undefined,
          weeks: weeks ? Number(weeks) : undefined,
          monetization: fields.get("monetization") || undefined,
        }),
      });
      if (response.status === 401) {
        setStatus("login");
        return;
      }
      if (!response.ok) throw new Error("selector unavailable");
      const data = (await response.json()) as { results: Niche[] };
      setResults(data.results);
      setStatus("idle");
    } catch {
      setStatus("error");
    }
  }

  function recordOpen(slug: string) {
    void fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "open", slug }),
      keepalive: true,
    }).catch(() => {});
  }

  return (
    <section
      id={sectionId}
      aria-labelledby="bo-chon-ngach-title"
      className="scroll-mt-20 rounded-xl border border-border bg-card p-5 sm:p-6"
    >
      <h2 id="bo-chon-ngach-title" className="text-xl font-bold tracking-[-0.02em] text-foreground">
        Bộ chọn ngách app
      </h2>
      <p className="mt-2 max-w-[65ch] text-base leading-relaxed text-muted">{intro}</p>
      <form onSubmit={submit} className="mt-5 grid gap-4 sm:grid-cols-3">
        <label className="text-sm font-semibold text-foreground">
          Nền tảng
          <select name="platform" disabled={status === "loading"} className={fieldClass}>
            <option value="">Tất cả</option>
            {Object.entries(PLATFORM_VI).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <label className="text-sm font-semibold text-foreground">
          Thời gian build tối đa
          <select name="weeks" disabled={status === "loading"} className={fieldClass}>
            <option value="">Không giới hạn</option>
            {[2, 4, 6, 8, 12, 16].map((weeks) => (
              <option key={weeks} value={weeks}>
                {weeks} tuần
              </option>
            ))}
          </select>
        </label>
        <label className="text-sm font-semibold text-foreground">
          Mô hình kiếm tiền
          <select name="monetization" disabled={status === "loading"} className={fieldClass}>
            <option value="">Tất cả</option>
            {Object.entries(MONETIZATION_VI).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <div className="sm:col-span-3">
          <button
            disabled={status === "loading"}
            className="inline-flex min-h-11 cursor-pointer items-center rounded-lg bg-accent px-5 text-sm font-semibold text-accent-foreground transition-[background-color,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-accent-hover active:scale-[0.98] disabled:opacity-50"
          >
            {status === "loading" ? "Đang tìm…" : "Tìm ngách phù hợp"}
          </button>
        </div>
      </form>
      <div aria-live="polite">
        {status === "login" && (
          <p className="mt-4 text-base text-muted">
            <a href={loginHref(`${articlePath}#${sectionId}`)} className="font-semibold text-accent underline underline-offset-4">
              Đăng nhập Google
            </a>{" "}
            để xem gợi ý ngách.
          </p>
        )}
        {status === "error" && (
          <p className="mt-4 text-base text-muted">Chưa thể tải kết quả. Hãy thử lại.</p>
        )}
        {results?.length === 0 && (
          <p className="mt-4 text-base text-muted">
            Chưa có ngách khớp. Thử tăng thời gian build hoặc mở rộng bộ lọc.
          </p>
        )}
        {results && results.length > 0 && (
          <ul className="mt-5 divide-y divide-border border-t border-border">
            {results.map((idea) => (
              <li key={idea.slug} className="py-3.5">
                <a
                  onClick={() => recordOpen(idea.slug)}
                  href={`/y-tuong/${idea.slug}?nguon=bo-chon-ngach`}
                  className="text-base font-semibold text-foreground underline underline-offset-4 transition-colors duration-200 hover:text-accent"
                >
                  {idea.title}
                </a>
                <p className="mt-1 text-sm text-muted">
                  {PLATFORM_VI[idea.platform]} · {idea.devTimeWeeks.min}-{idea.devTimeWeeks.max} tuần ·{" "}
                  {idea.monetization.map((item) => MONETIZATION_VI[item]).join(", ")}
                </p>
              </li>
            ))}
          </ul>
        )}
      </div>
      {results && (
        <div className="mt-4">
          <ClerkSignOutButton redirectUrl={`${articlePath}#${sectionId}`} />
        </div>
      )}
    </section>
  );
}
