"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { loginHref } from "@/lib/auth-links";
import type { MarketReport } from "@/lib/market-reports";
import { viDate } from "@/lib/format";
import { displayMarketScore, scoreOutOfTen } from "@/lib/market-score";
import { MarketSizingDiagram } from "./MarketSizingDiagram";

type ReportState =
  | { status: "loading" | "sign-in" | "error" }
  | { status: "ready"; report: MarketReport | null };

const verdictLabels = { mvp: "Nên thử MVP", validate: "Cần xác thực thêm", skip: "Chưa nên build" };
const sourceLabels = { confirmed: "Nguồn gốc", secondary: "Nguồn thứ cấp", "vendor-claimed": "Hãng công bố" };

function ReportAssessment({
  title,
  assessment,
  higherMeans,
}: {
  title: string;
  assessment: NonNullable<MarketReport["gap"]>;
  higherMeans: string;
}) {
  const score = scoreOutOfTen(assessment.criteria);
  return (
    <section className="min-w-0 rounded-xl border border-border bg-card p-5">
      <h3 className="text-base font-bold text-foreground">
        {title} · <span className="tabular-nums text-accent">{displayMarketScore(score)}/10</span>
      </h3>
      <ul aria-label={`Biểu đồ tiêu chí · ${title}`} className="mt-4 space-y-3">
        {assessment.criteria.map(({ name, score: points }) => (
          <li key={name}>
            <div className="flex items-baseline justify-between gap-3 text-sm">
              <span className="text-foreground">{name}</span>
              <strong className="shrink-0 tabular-nums text-foreground">{points}/2</strong>
            </div>
            <div aria-hidden="true" className="mt-1.5 grid grid-cols-2 gap-1.5">
              {[1, 2].map((step) => (
                <span
                  key={step}
                  className={`h-2 rounded-sm ${points >= step ? "bg-accent" : "bg-surface-subtle"}`}
                />
              ))}
            </div>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-sm text-muted">{higherMeans}</p>
      <details className="mt-4 border-t border-border pt-3 text-sm">
        <summary className="cursor-pointer font-semibold text-foreground underline-offset-4 hover:text-accent hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent">
          Xem căn cứ chấm điểm
        </summary>
        <p className="mt-3 text-base leading-relaxed text-foreground">{assessment.scope}</p>
        <p className="mt-2 text-sm text-muted">{assessment.method}</p>
        <ul className="mt-3 space-y-2 text-base leading-relaxed text-muted">
          {assessment.criteria.map(({ name, reason }) => (
            <li key={name}>
              <strong className="text-foreground">{name}.</strong> {reason}
            </li>
          ))}
        </ul>
      </details>
    </section>
  );
}

export function MarketReportArticle({ slug, nicheSlug }: { slug: string; nicheSlug: string }) {
  const [state, setState] = useState<ReportState>({ status: "loading" });
  const localPreview =
    process.env.NODE_ENV === "development" && process.env.NEXT_PUBLIC_NGACH_REPORT_PREVIEW === "1";

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      try {
        const endpoint = localPreview
          ? `/api/local-market-report?niche=${encodeURIComponent(nicheSlug)}`
          : `/api/product-briefs/${encodeURIComponent(slug)}`;
        const response = await fetch(endpoint, {
          signal: controller.signal,
          cache: "no-store",
        });
        if (controller.signal.aborted) return;
        if (response.status === 401) {
          setState({ status: "sign-in" });
          return;
        }
        if (!response.ok) throw new Error("Could not load market report");
        const { report }: { report: MarketReport | null } = await response.json();
        if (!controller.signal.aborted) setState({ status: "ready", report });
      } catch {
        if (!controller.signal.aborted) setState({ status: "error" });
      }
    }

    void load();
    return () => controller.abort();
  }, [slug, nicheSlug, localPreview]);

  useEffect(() => {
    if (state.status !== "ready" || !state.report) return;
    const id = window.location.hash.slice(1);
    if (id) document.getElementById(id)?.scrollIntoView();
  }, [state]);

  if (state.status === "loading")
    return (
      <p role="status" className="text-base text-muted">
        Đang tải báo cáo…
      </p>
    );
  if (state.status === "error")
    return (
      <p role="status" className="text-base text-muted">
        Chưa tải được báo cáo. Hãy tải lại trang để thử lại.
      </p>
    );
  if (state.status === "sign-in") {
    return (
      <section className="rounded-xl border border-border bg-card p-6 sm:p-8">
        <h2 className="text-xl font-bold tracking-[-0.02em] text-foreground">Đọc báo cáo đầy đủ</h2>
        <p className="mt-2 max-w-[60ch] text-base leading-relaxed text-muted">
          Đăng nhập để xem toàn bộ phân tích đối thủ, quy mô TAM/SAM/SOM, bằng chứng khoảng trống và khuyến nghị có nên build.
        </p>
        <Link
          href={loginHref(window.location.pathname + window.location.search + window.location.hash)}
          prefetch={false}
          className="mt-5 inline-flex min-h-11 items-center rounded-lg bg-accent px-5 text-sm font-semibold text-accent-foreground transition-[background-color,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-accent-hover active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          Đăng nhập bằng Google
        </Link>
      </section>
    );
  }
  if (state.status !== "ready" || !state.report) {
    return <p className="text-base text-muted">Ngách này chưa có báo cáo đã kiểm tra.</p>;
  }

  const { report } = state;
  const sections = [
    ["Tín hiệu nhu cầu", report.demand],
    ["Khách hàng mục tiêu và bài toán", report.entry],
    ["Rủi ro triển khai", report.risks],
  ];

  return (
    <div className="space-y-10 text-base leading-[1.7] [&_section]:scroll-mt-20">
      <nav aria-label="Mục lục báo cáo" className="flex flex-wrap gap-x-5 gap-y-2 border-y border-border py-3 text-sm font-medium">
        {[
          ["phan-tich", "Phân tích"],
          ["doi-thu", "Đối thủ"],
          ["quy-mo", "Quy mô"],
          ...(report.deepDive ? [["co-hoi", "Cơ hội"]] : []),
          ["cham-diem", "Chấm điểm"],
          ["khuyen-nghi", "Khuyến nghị"],
          ["nguon", "Nguồn"],
        ].map(([id, label]) => (
          <a
            key={id}
            href={`#${id}`}
            className="text-muted transition-colors duration-200 hover:text-accent hover:underline hover:underline-offset-4"
          >
            {label}
          </a>
        ))}
      </nav>

      <section id="phan-tich" className="max-w-[65ch] space-y-6">
        <h2 className="text-xl font-bold tracking-[-0.02em] text-foreground">Phân tích thị trường</h2>
        {sections.map(([title, body]) => (
          <div key={title}>
            <h3 className="text-base font-bold text-foreground">{title}</h3>
            <p className="mt-1.5 text-muted">{body}</p>
          </div>
        ))}
        {report.deepDive && (
          <div className="space-y-3">
            <h3 className="text-base font-bold text-foreground">Thay đổi trên thị trường</h3>
            {report.deepDive.timing.map(({ title, detail }) => (
              <p key={title} className="text-muted">
                <strong className="text-foreground">{title}. </strong>
                {detail}
              </p>
            ))}
          </div>
        )}
      </section>

      <section id="doi-thu">
        <h2 className="text-xl font-bold tracking-[-0.02em] text-foreground">Đối thủ và giá tham chiếu</h2>
        <ul className="mt-3 divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
          {report.competitors.map(({ name, price, angle, sourceUrl }) => (
            <li className="grid gap-x-5 gap-y-1 p-4 sm:grid-cols-[1fr_auto]" key={name}>
              <a
                href={sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-base font-semibold text-foreground underline underline-offset-4 transition-colors duration-200 hover:text-accent"
              >
                {name}
              </a>
              <span className="text-base font-semibold tabular-nums text-accent sm:text-right">{price}</span>
              <p className="mt-1 max-w-[65ch] text-sm leading-relaxed text-muted sm:col-span-2">{angle}</p>
            </li>
          ))}
        </ul>
        {report.deepDive && (
          <div className="mt-6 max-w-[65ch] space-y-4">
            <h3 className="text-base font-bold text-foreground">Đối thủ giải quyết vấn đề gì?</h3>
            {report.deepDive.teardown.map(({ title, detail }) => (
              <div key={title} className="border-l-2 border-accent pl-4">
                <h4 className="text-base font-bold text-foreground">{title}</h4>
                <p className="mt-1 text-muted">{detail}</p>
              </div>
            ))}
          </div>
        )}
      </section>

      <section id="quy-mo">
        <h2 className="text-xl font-bold tracking-[-0.02em] text-foreground">Quy mô thị trường</h2>
        <p className="mt-2 max-w-[65ch] text-muted">{report.sizing.population}</p>
        <MarketSizingDiagram sizing={report.sizing} />
        {report.deepDive && (
          <div className="mt-6 max-w-[65ch] border-l-2 border-border pl-4">
            <h3 className="text-base font-bold text-foreground">Doanh thu và chi phí năm đầu</h3>
            <p className="mt-1.5 text-muted">{report.deepDive.economics}</p>
          </div>
        )}
      </section>

      {report.deepDive && (
        <section id="co-hoi">
          <h2 className="text-xl font-bold tracking-[-0.02em] text-foreground">Ma trận khoảng trống thị trường</h2>
          <div className="mt-3 divide-y divide-border rounded-xl border border-border bg-card">
            {report.deepDive.opportunities.map(({ title, evidence, decision }) => (
              <div key={title} className="grid gap-3 p-4 text-sm leading-relaxed sm:grid-cols-[1fr_1.5fr_1.2fr] sm:gap-5 sm:p-5">
                <h3 className="text-base font-bold text-foreground">{title}</h3>
                <p className="text-muted">
                  <strong className="text-foreground">Bằng chứng. </strong>
                  {evidence}
                </p>
                <p className="text-muted">
                  <strong className="text-foreground">Quyết định. </strong>
                  {decision}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="max-w-[65ch]">
        <h2 className="text-xl font-bold tracking-[-0.02em] text-foreground">Số liệu loại khỏi ước tính</h2>
        <p className="mt-2 text-muted">{report.rejectedNumbers}</p>
      </section>

      <section id="cham-diem" className="space-y-4">
        <h2 className="text-xl font-bold tracking-[-0.02em] text-foreground">Cách chấm điểm</h2>
        <div className="grid items-start gap-5 md:grid-cols-2">
          {report.gap && (
            <ReportAssessment
              title="Điểm GAP thị trường"
              assessment={report.gap}
              higherMeans="Điểm cao nghĩa là khoảng trống có bằng chứng mạnh hơn."
            />
          )}
          {report.buildDifficulty && (
            <ReportAssessment
              title="Độ khó khi build"
              assessment={report.buildDifficulty}
              higherMeans="Điểm cao nghĩa là khó triển khai hơn."
            />
          )}
        </div>
      </section>

      <section id="khuyen-nghi" className="rounded-xl border border-accent/30 bg-accent-soft p-6">
        <h2 className="text-xl font-bold tracking-[-0.02em] text-foreground">
          Khuyến nghị: {verdictLabels[report.verdict]}
        </h2>
        <p className="mt-2 max-w-[65ch] text-foreground">{report.summary}</p>
        <h3 className="mt-4 text-base font-bold text-foreground">Cách thử trước khi build</h3>
        <p className="mt-1 max-w-[65ch] text-muted">{report.validation}</p>
      </section>

      <section id="nguon" className="border-t border-border pt-6">
        <h2 className="text-xl font-bold tracking-[-0.02em] text-foreground">Nguồn và ngày kiểm tra</h2>
        <ul className="mt-4 space-y-3 text-sm">
          {report.sources.map(({ claim, sourceUrl, label, checkedAt }) => (
            <li key={`${sourceUrl}-${claim}`}>
              <a
                href={sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-accent underline underline-offset-4 transition-colors duration-200 hover:text-accent-hover"
              >
                {claim}
              </a>
              <span className="mt-0.5 block text-sm text-muted">
                {sourceLabels[label]} · {viDate(checkedAt)}
              </span>
            </li>
          ))}
        </ul>
        <p className="mt-5 text-sm text-muted">Rà soát ngày {viDate(report.checkedAt)} · Thị trường Việt Nam</p>
      </section>
    </div>
  );
}
