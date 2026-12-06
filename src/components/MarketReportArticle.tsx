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

function ReportAssessment({ title, assessment, higherMeans }: {
  title: string;
  assessment: NonNullable<MarketReport["gap"]>;
  higherMeans: string;
}) {
  const score = scoreOutOfTen(assessment.criteria);
  return (
    <section className="min-w-0 rounded-xl border border-border bg-card p-4 sm:p-5">
      <h3 className="text-xl font-bold">{title} · {displayMarketScore(score)}/10</h3>
      <ul aria-label={`Biểu đồ tiêu chí · ${title}`} className="mt-4 space-y-3">
        {assessment.criteria.map(({ name, score: points }) => (
          <li key={name}>
            <div className="flex items-baseline justify-between gap-3 text-sm">
              <span>{name}</span><strong className="shrink-0 tabular-nums">{points}/2</strong>
            </div>
            <div aria-hidden="true" className="mt-1 grid grid-cols-2 gap-1">
              {[1, 2].map((step) => (
                <span key={step} className={`h-2.5 rounded-sm border border-border ${points >= step ? "bg-indigo-600 dark:bg-indigo-300" : "bg-input"}`} />
              ))}
            </div>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-sm text-muted">{higherMeans}</p>
      <details className="mt-4 border-t border-border pt-3 text-sm">
        <summary className="cursor-pointer font-semibold underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4">Xem căn cứ chấm điểm</summary>
        <p className="mt-3">{assessment.scope}</p>
        <p className="mt-2 text-muted">{assessment.method}</p>
        <ul className="mt-3 space-y-2">
          {assessment.criteria.map(({ name, reason }) => <li key={name}><strong>{name}.</strong> {reason}</li>)}
        </ul>
      </details>
    </section>
  );
}

export function MarketReportArticle({ slug, nicheSlug }: { slug: string; nicheSlug: string }) {
  const [state, setState] = useState<ReportState>({ status: "loading" });
  const localPreview = process.env.NODE_ENV === "development"
    && process.env.NEXT_PUBLIC_NGACH_REPORT_PREVIEW === "1";

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      try {
        const endpoint = localPreview ? `/api/local-market-report?niche=${encodeURIComponent(nicheSlug)}` : `/api/product-briefs/${encodeURIComponent(slug)}`;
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

  if (state.status === "loading") return <p role="status" className="text-sm text-muted">Đang tải báo cáo…</p>;
  if (state.status === "error") return <p role="status" className="text-base text-muted">Chưa tải được báo cáo. Hãy tải lại trang để thử lại.</p>;
  if (state.status === "sign-in") {
    return (
      <section className="space-y-4 rounded-xl border border-border bg-card p-5 text-base sm:p-7">
        <h2 className="text-xl font-bold">Đọc báo cáo đầy đủ</h2>
        <p>Đăng nhập để xem phân tích thị trường và khuyến nghị có nên build.</p>
        <Link href={loginHref(window.location.pathname + window.location.search + window.location.hash)} prefetch={false} className="btn-primary inline-flex min-h-11 items-center rounded-lg bg-foreground px-4 font-bold text-background dark:border-transparent">
          Đăng nhập bằng Google
        </Link>
      </section>
    );
  }
  if (state.status !== "ready" || !state.report) {
    return <p className="text-sm text-muted">Ngách này chưa có báo cáo đã kiểm tra.</p>;
  }

  const { report } = state;
  const sections = [
    ["Tín hiệu nhu cầu", report.demand],
    ["Khách hàng mục tiêu và bài toán", report.entry],
    ["Rủi ro triển khai", report.risks],
  ];
  return (
    <div className="space-y-9 text-base leading-relaxed sm:text-lg [&_section]:scroll-mt-6 [&_h2]:mb-2 [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-indigo-900 dark:[&_h2]:text-indigo-100 [&_h3]:text-indigo-800 dark:[&_h3]:text-indigo-300 [&_h4]:text-indigo-800 dark:[&_h4]:text-indigo-300 [&_h3+p]:mt-1.5 [&_h4+p]:mt-1.5">
      <nav aria-label="Mục lục báo cáo" className="flex flex-wrap gap-x-5 gap-y-2 border-y border-border py-3 text-sm">
        {[
          ["phan-tich", "Phân tích"], ["doi-thu", "Đối thủ"], ["quy-mo", "Quy mô"],
          ...(report.deepDive ? [["co-hoi", "Cơ hội"]] : []),
          ["cham-diem", "Chấm điểm"], ["khuyen-nghi", "Khuyến nghị"], ["nguon", "Nguồn"],
        ].map(([id, label]) => <a key={id} href={`#${id}`} className="underline underline-offset-4">{label}</a>)}
      </nav>
      <section id="phan-tich" className="space-y-5">
        <h2>Phân tích thị trường</h2>
        {sections.map(([title, body]) => (
          <div key={title}><h3 className="font-bold">{title}</h3><p>{body}</p></div>
        ))}
        {report.deepDive && (
          <div className="space-y-3">
            <h3 className="font-bold">Thay đổi trên thị trường</h3>
            {report.deepDive.timing.map(({ title, detail }) => (
              <p key={title}><strong>{title}. </strong>{detail}</p>
            ))}
          </div>
        )}
      </section>
      <section id="doi-thu">
        <h2>Đối thủ và giá tham chiếu</h2>
        <ul className="mt-2 divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
          {report.competitors.map(({ name, price, angle, sourceUrl }) => (
            <li className="grid gap-x-5 gap-y-1 p-4 sm:grid-cols-[1fr_1fr]" key={name}>
              <a href={sourceUrl} target="_blank" rel="noopener noreferrer" className="font-bold underline underline-offset-2">{name}</a>
              <span className="font-semibold sm:text-right">{price}</span>
              <p className="text-sm text-muted sm:col-span-2">{angle}</p>
            </li>
          ))}
        </ul>
        {report.deepDive && (
          <div className="mt-5 space-y-4">
            <h3 className="font-bold">Đối thủ giải quyết vấn đề gì?</h3>
            {report.deepDive.teardown.map(({ title, detail }) => (
              <div key={title} className="border-l-2 border-indigo-400 pl-4">
                <h4 className="font-bold">{title}</h4>
                <p>{detail}</p>
              </div>
            ))}
          </div>
        )}
      </section>
      <section id="quy-mo">
        <h2>Quy mô thị trường</h2>
        <p>{report.sizing.population}</p>
        <MarketSizingDiagram sizing={report.sizing} />
        {report.deepDive && (
          <div className="mt-5 rounded-xl border border-border bg-card p-4 sm:p-5">
            <h3 className="font-bold">Doanh thu và chi phí năm đầu</h3>
            <p className="mt-2">{report.deepDive.economics}</p>
          </div>
        )}
      </section>
      {report.deepDive && (
        <section id="co-hoi">
          <h2>Ma trận khoảng trống thị trường</h2>
          <div className="mt-3 divide-y divide-border rounded-xl border border-border bg-card">
            {report.deepDive.opportunities.map(({ title, evidence, decision }) => (
              <div key={title} className="grid gap-2 p-4 text-sm sm:grid-cols-[1fr_1.5fr_1.2fr] sm:gap-4 sm:p-5">
                <h3 className="font-bold">{title}</h3>
                <p><strong>Bằng chứng. </strong>{evidence}</p>
                <p><strong>Quyết định. </strong>{decision}</p>
              </div>
            ))}
          </div>
        </section>
      )}
      <section><h2>Số liệu loại khỏi ước tính</h2><p>{report.rejectedNumbers}</p></section>
      <section id="cham-diem" className="space-y-4">
        <h2>Cách chấm điểm</h2>
        <div className="grid items-start gap-4 md:grid-cols-2">
          {report.gap && <ReportAssessment title="Điểm GAP thị trường" assessment={report.gap} higherMeans="Điểm cao nghĩa là khoảng trống có bằng chứng mạnh hơn." />}
          {report.buildDifficulty && <ReportAssessment title="Độ khó khi build" assessment={report.buildDifficulty} higherMeans="Điểm cao nghĩa là khó triển khai hơn." />}
        </div>
      </section>
      <section id="khuyen-nghi" className="rounded-xl border border-sky-300 bg-sky-50 p-5 dark:border-sky-800 dark:bg-sky-950">
        <h2>Khuyến nghị · {verdictLabels[report.verdict]}</h2>
        <p className="mt-1">{report.summary}</p>
        <h3 className="mt-3 font-bold">Cách thử trước khi build</h3>
        <p>{report.validation}</p>
      </section>
      <section id="nguon" className="border-t border-border pt-6">
        <h2>Nguồn và ngày kiểm tra</h2>
        <ul className="space-y-3 text-sm">
          {report.sources.map(({ claim, sourceUrl, label, checkedAt }) => (
            <li key={`${sourceUrl}-${claim}`}>
              <a href={sourceUrl} target="_blank" rel="noopener noreferrer" className="text-blue-700 underline underline-offset-2 dark:text-blue-300">{claim}</a>
              <span className="block text-xs text-muted">{sourceLabels[label]} · {viDate(checkedAt)}</span>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-xs text-muted">Rà soát ngày {viDate(report.checkedAt)} · Thị trường Việt Nam</p>
      </section>
    </div>
  );
}
