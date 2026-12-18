import type { Product } from "@/lib/schema";
import type { ReactNode } from "react";
import { viDate } from "@/lib/format";
import { formatMeasuredMonth, productRevenue } from "@/lib/product-metrics";

const exactNumber = new Intl.NumberFormat("vi-VN", { maximumFractionDigits: 20 });

function MissingMetric({ label }: { label: string }) {
  return <span className="text-muted"><span aria-hidden="true">—</span><span className="sr-only">{label}</span></span>;
}

function SourceLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="nofollow noopener" className="font-medium text-accent underline underline-offset-4">
      {children}
    </a>
  );
}

export function WebTraffic({ product, detail = false }: { product: Product; detail?: boolean }) {
  const { traffic } = product;
  if (!traffic) return <MissingMetric label="Chưa có số liệu" />;

  return (
    <div>
      <div className="text-base font-bold leading-tight tabular-nums text-foreground">{exactNumber.format(traffic.value)} <span className={detail ? "" : "sr-only"}>{traffic.unit === "installs" ? "lượt cài đặt" : "lượt truy cập"}</span></div>
      <div className="text-sm leading-snug text-muted">
        {traffic.measuredMonth ? `Tháng ${formatMeasuredMonth(traffic.measuredMonth)}` : "Chưa rõ kỳ đo"}
      </div>
      {detail && (
        <div className="mt-1 text-muted">
          {traffic.sourceUrl ? <SourceLink href={traffic.sourceUrl}>{traffic.source}</SourceLink> : traffic.source}
          {" · Ghi nhận "}<time dateTime={traffic.fetchedAt}>{viDate(traffic.fetchedAt)}</time>
        </div>
      )}
    </div>
  );
}

export function PublishedRevenue({ product, detail = false, renderMore }: {
  product: Product;
  detail?: boolean;
  renderMore?: (count: number) => ReactNode;
}) {
  const observations = productRevenue(product);
  if (!observations.length) return <MissingMetric label="Chưa có nguồn" />;
  return (
    <div className="space-y-2">
      {(detail ? observations : observations.slice(0, 1)).map((observation, index) => (
        <div key={index}>
          <div className="inline-flex flex-wrap items-baseline gap-x-2">
            <span className="whitespace-nowrap text-base font-bold leading-tight tabular-nums text-[#087b55] dark:text-emerald-300">
              {observation.qualifier === "approximate" && "≈ "}
              {exactNumber.format(observation.amount)}{observation.qualifier === "at_least" && "+"} {observation.currency}
            </span>
            {index === 0 && observations.length > 1 && renderMore?.(observations.length - 1)}
          </div>
          <div className="text-sm leading-snug text-muted">{observation.typeLabel} · {observation.periodLabel}</div>
          {detail && (
            <div className="mt-1 text-muted">
              <SourceLink href={observation.sourceUrl}>{observation.sourceLabel}</SourceLink>
              {observation.publishedAt && !observation.periodLabel.startsWith("Công bố") && (
                <> · Công bố <time dateTime={observation.publishedAt}>{viDate(observation.publishedAt)}</time></>
              )}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

export function StoreListings({ product, detail = false }: { product: Product; detail?: boolean }) {
  const { appStore, googlePlay } = product.storeUrls;
  const { ios, android } = product.storeMetrics ?? {};
  if (!appStore && !googlePlay) {
    return <MissingMetric label="Chưa có cửa hàng" />;
  }

  return (
    <ul className="space-y-1">
      {appStore && (
        <li>
          {detail ? <SourceLink href={appStore}>App Store</SourceLink> : <span>{ios ? "iOS" : "App Store"}</span>}
          {ios && (
            <>
              <span> · {exactNumber.format(ios.stars)} <span aria-hidden="true">★</span><span className="sr-only"> sao</span> ({ios.ratingCountDisplay}{detail && " đánh giá"})</span>
              {detail && (
                <div className="text-muted">
                  {ios.country} · <time dateTime={ios.observedAt}>{viDate(ios.observedAt)}</time>
                  {ios.sourceAge && ` · Bản xem ${ios.sourceAge}`}
                </div>
              )}
            </>
          )}
        </li>
      )}
      {googlePlay && (
        <li>
          {detail ? <SourceLink href={googlePlay}>Google Play</SourceLink> : <span>{android ? "Android" : "Google Play"}</span>}
          {android && (
            <>
              <span> · {android.downloadTier}{detail ? " lượt tải tích lũy" : " lượt tải"}</span>
              {detail && (
                <div className="text-muted">
                  <time dateTime={android.observedAt}>{viDate(android.observedAt)}</time>
                  {android.sourceAge && ` · Bản xem ${android.sourceAge}`}
                </div>
              )}
            </>
          )}
        </li>
      )}
    </ul>
  );
}

export function StatCard({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="py-4 sm:px-5 sm:first:pl-0 sm:last:pr-0">
      <div className="text-sm font-medium text-muted">{label}</div>
      <div className="mt-1 text-xl font-bold tabular-nums tracking-[-0.02em] text-foreground">{value}</div>
      {hint && <div className="mt-1 text-sm text-muted">{hint}</div>}
    </div>
  );
}
