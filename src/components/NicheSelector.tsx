"use client";

import { useState, type FormEvent } from "react";
import { loginHref } from "@/lib/auth-links";
import { MONETIZATION_VI, PLATFORM_VI } from "@/lib/format";
import type { Idea } from "@/lib/schema";

type Niche = Pick<Idea, "slug" | "title" | "platform" | "monetization" | "devTimeWeeks">;

const endpoint = "/api/bo-chon-ngach";
const sectionId = "bo-chon-ngach";
const fieldClass = "mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-sm";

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
      const data = await response.json() as { results: Niche[] };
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
    <section id={sectionId} aria-labelledby="bo-chon-ngach-title" className="scroll-mt-6 rounded-xl border border-border bg-card p-5 sm:p-6">
      <h2 id="bo-chon-ngach-title" className="text-xl font-bold">Bộ chọn ngách app</h2>
      <p className="mt-2 text-sm leading-relaxed text-muted">{intro}</p>
      <form onSubmit={submit} className="mt-4 grid gap-3 sm:grid-cols-3">
        <label className="text-sm font-medium">
          Nền tảng
          <select name="platform" className={fieldClass}>
            <option value="">Tất cả</option>
            {Object.entries(PLATFORM_VI).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </label>
        <label className="text-sm font-medium">
          Thời gian build tối đa
          <select name="weeks" className={fieldClass}>
            <option value="">Không giới hạn</option>
            {[2, 4, 6, 8, 12, 16].map((weeks) => <option key={weeks} value={weeks}>{weeks} tuần</option>)}
          </select>
        </label>
        <label className="text-sm font-medium">
          Mô hình kiếm tiền
          <select name="monetization" className={fieldClass}>
            <option value="">Tất cả</option>
            {Object.entries(MONETIZATION_VI).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </label>
        <button disabled={status === "loading"} className="btn-primary w-fit rounded-md bg-foreground px-4 py-2 text-sm font-bold text-background disabled:opacity-50">
          {status === "loading" ? "Đang tìm…" : "Tìm ngách phù hợp"}
        </button>
      </form>
      <div aria-live="polite">
        {status === "login" && <p className="mt-4 text-sm"><a href={loginHref(`${articlePath}#${sectionId}`)} className="font-semibold underline">Đăng nhập Google</a> để xem gợi ý ngách.</p>}
        {status === "error" && <p className="mt-4 text-sm text-muted">Chưa thể tải kết quả. Hãy thử lại.</p>}
        {results?.length === 0 && <p className="mt-4 text-sm text-muted">Chưa có ngách khớp. Thử tăng thời gian build hoặc mở rộng bộ lọc.</p>}
        {results && results.length > 0 && (
          <ul className="mt-4 divide-y divide-border border-t border-border">
            {results.map((idea) => (
              <li key={idea.slug} className="py-3 text-sm">
                <a onClick={() => recordOpen(idea.slug)} href={`/y-tuong/${idea.slug}?nguon=bo-chon-ngach`} className="font-semibold underline">{idea.title}</a>
                <p className="mt-1 text-muted">{PLATFORM_VI[idea.platform]} · {idea.devTimeWeeks.min}–{idea.devTimeWeeks.max} tuần · {idea.monetization.map((item) => MONETIZATION_VI[item]).join(", ")}</p>
              </li>
            ))}
          </ul>
        )}
      </div>
      {results && (
        <form action="/auth/logout" method="post" className="mt-4">
          <input name="next" type="hidden" value={`${articlePath}#${sectionId}`} />
          <button className="text-sm text-muted underline">Đăng xuất</button>
        </form>
      )}
    </section>
  );
}
