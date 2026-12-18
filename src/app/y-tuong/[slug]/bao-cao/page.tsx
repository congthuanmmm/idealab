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
    { title: "Khoảng trống thị trường", assessment: report?.gap, note: "Điểm cao hơn nghĩa là bằng chứng về khoảng trống mạnh hơn." },
    { title: "Độ khó triển khai", assessment: report?.buildDifficulty, note: "Điểm cao hơn nghĩa là MVP khó triển khai hơn." },
  ];

  return (
    <>
      <Header />
      <main className="oa-frame px-4 py-8 sm:px-8 lg:px-12 lg:py-12">
        <nav aria-label="Breadcrumb" className="font-mono text-xs text-muted">
          <Link href="/" className="transition-colors hover:text-foreground">
            Ngach.app
          </Link>{" "}
          <span aria-hidden="true">/</span>{" "}
          <Link href={`/y-tuong/${idea.slug}`} className="transition-colors hover:text-foreground">
            {idea.title}
          </Link>{" "}
          <span aria-hidden="true">/</span> <span className="text-foreground">Báo cáo thị trường Việt Nam</span>
        </nav>

        <header className="mt-6 max-w-[46rem]">
          <p className="oa-label">Báo cáo thị trường Việt Nam</p>
          <h1 id="report-title" className="mt-2 text-3xl font-bold leading-[1.12] tracking-[-0.03em] text-foreground sm:text-4xl">
            {idea.title}
          </h1>
          <p className="mt-3 text-[15px] leading-[1.7] text-muted">
            {report?.teaser ?? idea.tagline}
          </p>
        </header>

        <article aria-labelledby="report-title" className="mt-8 max-w-[46rem]">
          {report && idea.products[0] ? (
            <MarketReportArticle slug={idea.products[0].slug} nicheSlug={idea.slug} />
          ) : (
            <p className="border-y border-border py-5 text-base text-muted">
              Ngách này chưa có báo cáo đã kiểm tra.
            </p>
          )}

          {scores.some(({ assessment }) => assessment) && (
            <section
              aria-label="Tổng quan điểm"
              className="mb-10 grid gap-6 border-y border-border py-6 sm:grid-cols-2 sm:gap-8"
            >
              {scores.map(({ title, assessment, note }) => {
                if (!assessment) return null;
                const score = scoreOutOfTen(assessment.criteria);
                return (
                  <div key={title}>
                    <h2 className="text-base font-bold text-foreground">{title}</h2>
                    <p className="my-2 text-xl font-extrabold tabular-nums tracking-[-0.02em] text-foreground">
                      {displayMarketScore(score)}
                      <span className="text-base font-medium text-muted">/10</span>
                    </p>
                    <div aria-hidden="true" className="h-2 overflow-hidden rounded-full bg-surface-subtle">
                      <div className="h-full rounded-full bg-accent" style={{ width: `${score * 10}%` }} />
                    </div>
                    <p className="mt-2.5 text-sm text-muted">{note}</p>
                  </div>
                );
              })}
            </section>
          )}

          <aside className="mt-12 border-t border-border pt-6">
            <h2 className="text-xl font-bold tracking-[-0.02em] text-foreground">
              Bước tiếp theo: chọn một sản phẩm để phân tích
            </h2>
            <p className="mt-2 text-base leading-relaxed text-muted">
              Xem đối thủ trong ngách làm gì, thu tiền thế nào và người dùng còn thiếu gì trước khi viết spec.
            </p>
            <Link
              href={stepAnchor(3)}
              className="mt-3 inline-flex min-h-11 items-center text-sm font-semibold text-accent underline underline-offset-4 transition-colors duration-200 hover:text-accent-hover"
            >
              Xem hướng dẫn bước 3 →
            </Link>
          </aside>
        </article>
      </main>
    </>
  );
}
