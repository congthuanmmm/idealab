import type { Product } from "@/lib/schema";
import type { ReactNode } from "react";
import { viDate } from "@/lib/format";
import { formatMeasuredMonth, productRevenue } from "@/lib/product-metrics";

const exactNumber = new Intl.NumberFormat("vi-VN", { maximumFractionDigits: 20 });

function MissingMetric({ label }: { label: string }) {
  return <span className="font-mono text-[13px] text-muted"><span aria-hidden="true">—</span><span className="sr-only">{label}</span></span>;
}

function SourceLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="nofollow noopener" className="font-medium text-accent underline underline-offset-4 hover:text-accent-hover">
      {children}
    </a>
  );
}

export function WebTraffic({ product, detail = false }: { product: Product; detail?: boolean }) {
  const { traffic } = product;
  if (!traffic) return <MissingMetric label="Chưa có số liệu" />;

  return (
    <div>
      <div className="font-mono text-[13px] font-medium leading-tight tabular-nums text-foreground">
        {exactNumber.format(traffic.value)}
        <span className={detail ? " font-sans font-normal text-muted" : "sr-only"}>
          {" "}{traffic.unit === "installs" ? "lượt cài đặt" : "lượt truy cập"}
        </span>
      </div>
      <div className="mt-0.5 text-[11.5px] leading-snug text-muted">
        {traffic.measuredMonth ? `Tháng ${formatMeasuredMonth(traffic.measuredMonth)}` : "Chưa rõ kỳ đo"}
      </div>
      {detail && (
        <div className="mt-1 text-xs text-muted">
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
  const supplementary = product.revenueDetails ?? [];
  if (!observations.length && !supplementary.length) return <MissingMetric label="Chưa có nguồn" />;
  if (!detail && !observations.length) {
    return <div className="text-xs text-muted">Số liệu riêng {renderMore?.(supplementary.length)}</div>;
  }
  return (
    <div className="space-y-1.5">
      {(detail ? observations : observations.slice(0, 1)).map((observation, index) => (
        <div key={index}>
          <div className={`inline-flex items-center gap-1 ${detail ? "flex-wrap" : "flex-nowrap lg:justify-end"}`}>
            <span className="inline-flex shrink-0 items-center whitespace-nowrap rounded-[6px] border border-good-border bg-good-bg px-1.5 py-0.5 font-mono text-[12px] font-semibold leading-tight tabular-nums text-good">
              {observation.qualifier === "approximate" && "≈ "}
              {exactNumber.format(observation.amount)}{observation.qualifier === "at_least" && "+"} {observation.currency}
            </span>
            {index === 0 && observations.length + supplementary.length > 1 && renderMore?.(observations.length + supplementary.length - 1)}
          </div>
          <div className="mt-0.5 truncate text-[11.5px] leading-snug text-muted">{observation.typeLabel} · {observation.periodLabel}</div>
          {detail && (
            <div className="mt-1 text-xs text-muted">
              <SourceLink href={observation.sourceUrl}>{observation.sourceLabel}</SourceLink>
              {observation.publishedAt && !observation.periodLabel.startsWith("Công bố") && (
                <> · Công bố <time dateTime={observation.publishedAt}>{viDate(observation.publishedAt)}</time></>
              )}
            </div>
          )}
        </div>
      ))}
      {detail && supplementary.map((observation, index) => (
        <div key={`extra-${index}`} className="border-t border-border/70 pt-1.5">
          <div className="font-mono text-[12px] font-semibold tabular-nums text-foreground">
            {observation.estimate && "≈ "}{exactNumber.format(observation.amount)} {observation.currency}
          </div>
          <div className="text-[11.5px] leading-snug text-muted">
            {observation.kind === "revenue" ? (observation.estimate ? "Revenue ước tính" : "Doanh thu") : observation.kind.toUpperCase()} · {observation.periodLabel} · Không dùng xếp hạng
          </div>
          <div className="mt-1 text-xs text-muted">
            <SourceLink href={observation.sourceUrl}>{observation.sourceLabel}</SourceLink>
            {" · Kiểm tra "}<time dateTime={observation.checkedAt}>{viDate(observation.checkedAt)}</time>
          </div>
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
    <ul className="space-y-1 text-[12px]">
      {appStore && (
        <li className={`text-muted ${detail ? "" : "truncate whitespace-nowrap"}`}>
          {detail ? <SourceLink href={appStore}>App Store</SourceLink> : <span className="font-medium text-foreground">{ios ? "iOS" : "App Store"}</span>}
          {ios && (
            <>
              <span className="font-mono tabular-nums"> · {exactNumber.format(ios.stars)}<span aria-hidden="true">★</span><span className="sr-only"> sao</span> ({ios.ratingCountDisplay}{detail && " đánh giá"})</span>
              {detail && (
                <div className="text-xs text-muted">
                  {ios.country} · <time dateTime={ios.observedAt}>{viDate(ios.observedAt)}</time>
                  {ios.sourceAge && ` · Bản xem ${ios.sourceAge}`}
                </div>
              )}
            </>
          )}
        </li>
      )}
      {googlePlay && (
        <li className="text-muted break-words">
          {detail ? <SourceLink href={googlePlay}>Google Play</SourceLink> : <span className="font-medium text-foreground">{android ? "Android" : "Google Play"}</span>}
          {android && (
            <>
              {android.stars !== undefined && <span className="font-mono tabular-nums"> · {exactNumber.format(android.stars)}★{android.reviewCountDisplay && ` (${android.reviewCountDisplay}${detail ? " đánh giá" : ""})`}</span>}
              {android.downloadTier && <span className="font-mono tabular-nums"> · {android.downloadTier}{detail ? " lượt tải tích lũy" : ""}</span>}
              {detail && (
                <div className="text-xs text-muted">
                  {android.locale && `${android.locale} · `}<time dateTime={android.observedAt}>{viDate(android.observedAt)}</time>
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
      <div className="oa-label">{label}</div>
      <div className="mt-1.5 font-mono text-lg font-semibold tabular-nums tracking-[-0.02em] text-foreground">{value}</div>
      {hint && <div className="mt-0.5 text-xs text-muted">{hint}</div>}
    </div>
  );
}
