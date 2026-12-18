import type { Metadata } from "next";
import Link from "next/link";
import { Header } from "@/components/Header";
import { abs, crumbs, ldJson } from "@/components/CamNang";
import { listCollections } from "@/lib/collections";
import { viDate } from "@/lib/format";

export const metadata: Metadata = {
  title: "Bảng xếp hạng & tổng hợp App, SaaS theo dữ liệu thật",
  description:
    "Các bảng xếp hạng và tổng hợp ý tưởng App & SaaS theo Revenue công bố, lượt truy cập, thời gian làm MVP, mô hình kiếm tiền và Báo cáo thị trường Việt Nam.",
  alternates: { canonical: "/top" },
  openGraph: {
    type: "website",
    title: "Bảng xếp hạng & tổng hợp App, SaaS | Ngach.app",
    description:
      "Tổng hợp ngách và sản phẩm App & SaaS theo dữ liệu công bố có nguồn đối chiếu.",
    url: "/top",
  },
};

export default function TopIndexPage() {
  const collections = listCollections();

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: "Bảng xếp hạng & tổng hợp App, SaaS",
      description: metadata.description,
      url: abs("/top"),
      inLanguage: "vi",
    },
    crumbs([
      ["Ngach.app", "/"],
      ["Xếp hạng", "/top"],
    ]),
  ];

  return (
    <>
      <Header />
      <main className="oa-frame">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson(jsonLd) }} />

        <section className="px-4 py-8 sm:px-8 lg:px-12 lg:py-12">
          <p className="oa-label">Tổng hợp từ dữ liệu thật · Cập nhật tự động</p>
          <h1 className="mt-2.5 max-w-3xl text-3xl font-bold leading-[1.1] tracking-[-0.035em] text-foreground sm:text-[2.6rem]">
            Bảng xếp hạng &amp; danh sách tuyển chọn
          </h1>
          <p className="mt-3 max-w-[58ch] text-[15px] leading-relaxed text-foreground/80">
            Các bảng tổng hợp theo lát cắt dữ liệu công bố — Revenue, lưu lượng truy cập, thời gian làm MVP, mô hình kiếm tiền và Báo cáo thị trường Việt Nam. Không nhận tài trợ thứ hạng.
          </p>
        </section>

        <section className="oa-band px-4 py-7 sm:px-8 lg:px-12 lg:py-10" aria-label="Danh sách bảng xếp hạng">
          <div className="flex items-center justify-between gap-4 border-b border-border pb-3">
            <span className="oa-label">Danh sách ({collections.length})</span>
            <span className="oa-label">Quy mô dữ liệu</span>
          </div>

          <ul className="divide-y divide-border">
            {collections.map((item) => (
              <li key={item.slug}>
                <Link
                  href={`/top/${item.slug}`}
                  className="group grid grid-cols-1 items-baseline gap-1.5 py-4 transition-colors duration-150 hover:bg-hover sm:grid-cols-[7.5rem_minmax(0,1fr)_auto] sm:gap-6 sm:px-2"
                >
                  <time dateTime={item.updatedAt} className="font-mono text-xs tabular-nums text-muted">
                    {viDate(item.updatedAt)}
                  </time>
                  <div className="min-w-0">
                    <span className="block text-[15px] font-semibold leading-snug text-foreground transition-colors group-hover:underline group-hover:underline-offset-4">
                      {item.title}
                    </span>
                    <span className="mt-1 block truncate text-[13px] text-muted">
                      {item.description}
                    </span>
                  </div>
                  <span className="shrink-0 font-mono text-xs tabular-nums text-muted">
                    {item.countLabel}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </main>
    </>
  );
}
