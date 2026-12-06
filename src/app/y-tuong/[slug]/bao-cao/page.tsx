import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Header } from "@/components/Header";
import { MarketReportArticle } from "@/components/MarketReportArticle";
import { stepAnchor } from "@/lib/bat-dau";
import { getIdea } from "@/lib/content";
import { getMarketReport } from "@/lib/market-reports";
import { displayMarketScore, scoreOutOfTen } from "@/lib/market-score";

type ReportPageProps = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: ReportPageProps): Promise<Metadata> {
  const idea = getIdea((await params).slug);
  return {
    title: idea ? `Báo cáo thị trường · ${idea.title}` : "Báo cáo thị trường",
    robots: { index: false, follow: true },
  };
}

export default async function ReportPage({ params }: ReportPageProps) {
  const idea = getIdea((await params).slug);
  if (!idea) notFound();

  const report = getMarketReport(idea.slug);
  const scores = [
    { title: "GAP thị trường", assessment: report?.gap, note: "Độ mạnh của bằng chứng về khoảng trống." },
    { title: "Độ khó build", assessment: report?.buildDifficulty, note: "Ước tính kỹ thuật cho phạm vi MVP." },
  ];

  return (
    <>
      <Header />
      <main className="mx-auto max-w-5xl px-4 pb-12 sm:px-6">
        <Link href={`/y-tuong/${idea.slug}`} className="inline-flex min-h-11 items-center text-sm text-muted underline underline-offset-4 hover:text-foreground">
          ← Quay lại trang ngách
        </Link>
        <article className="mx-auto max-w-4xl">
          <header className="mb-7 mt-5 sm:mb-9">
            <p className="text-sm font-semibold text-indigo-700 dark:text-indigo-200">Báo cáo thị trường Việt Nam</p>
            <h1 className="mt-3 text-3xl font-bold leading-tight sm:text-5xl">{idea.title}</h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">{report?.teaser ?? idea.tagline}</p>
          </header>
          {scores.some(({ assessment }) => assessment) && (
            <section aria-label="Tổng quan điểm" className="mb-8 grid gap-3 sm:grid-cols-2">
              {scores.map(({ title, assessment, note }) => {
                if (!assessment) return null;
                const score = scoreOutOfTen(assessment.criteria);
                return (
                  <div key={title} className="rounded-xl border border-border bg-card p-4 sm:p-5">
                    <h2 className="text-sm font-bold">{title}</h2>
                    <p className="my-1.5 text-3xl font-bold tabular-nums">{displayMarketScore(score)}<span className="text-lg text-muted">/10</span></p>
                    <div aria-hidden="true" className="h-2 overflow-hidden rounded-full bg-input">
                      <div className="h-full rounded-full bg-indigo-600 dark:bg-indigo-300" style={{ width: `${score * 10}%` }} />
                    </div>
                    <p className="mt-2 text-sm text-muted">{note}</p>
                  </div>
                );
              })}
            </section>
          )}
          {report && idea.products[0] ? (
            <MarketReportArticle slug={idea.products[0].slug} nicheSlug={idea.slug} />
          ) : (
            <p className="rounded-xl border border-border bg-card p-5 text-muted">Ngách này chưa có báo cáo đã kiểm tra.</p>
          )}
          <aside className="mt-10 rounded-xl border border-border bg-card p-5">
            <p className="text-xs uppercase tracking-widest text-muted">Bước tiếp theo</p>
            <p className="mt-1 font-bold">Chọn một sản phẩm trong ngách để học: họ làm gì, thu tiền thế nào, còn thiếu gì.</p>
            <Link href={stepAnchor(3)} className="mt-2 inline-block text-sm font-semibold underline underline-offset-4 hover:text-muted">Xem hướng dẫn bước 3 →</Link>
          </aside>
        </article>
      </main>
    </>
  );
}
