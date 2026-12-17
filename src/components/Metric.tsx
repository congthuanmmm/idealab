import type { Product } from "@/lib/schema";
import { usd, viDate } from "@/lib/format";

const displayMonth = (month: string) => month.split("-").reverse().join("/");

export function WebTraffic({ product }: { product: Product }) {
  const { traffic, trafficReference } = product;
  if (traffic?.unit === "visits") {
    return (
      <div>
        <div className="font-semibold">{traffic.value.toLocaleString("vi-VN")} lượt</div>
        <div className="text-muted">
          {traffic.measuredMonth ? displayMonth(traffic.measuredMonth) : "Chưa rõ kỳ đo"}
          {" · "}
          {traffic.sourceUrl ? <a href={traffic.sourceUrl} className="underline">{traffic.source}</a> : traffic.source}
        </div>
      </div>
    );
  }
  if (!trafficReference) return <span className="text-muted">Chưa có nguồn</span>;
  return (
    <div>
      <a href={trafficReference.url} target="_blank" rel="nofollow noopener" className="font-medium text-accent underline underline-offset-4">
        Xem trên Similarweb
      </a>
      <div className="text-muted">
        {trafficReference.month ? `Có ước tính ${displayMonth(trafficReference.month)}` : "Chưa xác nhận kỳ đo"}
      </div>
    </div>
  );
}

export function PublishedRevenue({ product }: { product: Product }) {
  const { revenue, revenueObservations = [] } = product;
  if (!revenue && !revenueObservations.length) return <span className="text-muted">Chưa có nguồn</span>;
  return (
    <div className="space-y-2">
      {revenue && (
        <div>
          <div className="font-semibold">{usd(revenue.amountUsd)}</div>
          <div className="text-muted">
            {revenue.measuredMonth ? `Tháng ${displayMonth(revenue.measuredMonth)}` : viDate(revenue.publishedAt)}
          </div>
          <a href={revenue.sourceUrl} className="text-accent underline">{revenue.sourceLabel}</a>
        </div>
      )}
      {revenueObservations.map(({ kind, amount, currency, qualifier, periodLabel, sourceLabel, sourceUrl }) => (
        <div key={kind}>
          <div className="font-semibold">
            {qualifier === "approximate" && "≈ "}
            {amount.toLocaleString("vi-VN")}{qualifier === "at_least" && "+"} {currency}
            {kind !== "revenue" && ` ${kind.toUpperCase()}`}
          </div>
          <div className="text-muted">{periodLabel}</div>
          <a href={sourceUrl} className="text-accent underline">{sourceLabel}</a>
        </div>
      ))}
    </div>
  );
}

export function StoreListings({ product }: { product: Product }) {
  const { appStore, googlePlay } = product.storeUrls;
  const { ios, android } = product.storeMetrics ?? {};
  if (!appStore && !googlePlay) {
    return <span className="hidden text-muted md:inline">—</span>;
  }

  return (
    <ul className="space-y-1 [&_a]:font-medium [&_a]:text-accent [&_a]:underline [&_a]:underline-offset-4">
      {appStore && (
        <li>
          <a href={appStore} target="_blank" rel="nofollow noopener">{ios ? "iOS" : "App Store"}</a>
          {ios && (
            <>
              <span> · {ios.stars.toLocaleString("vi-VN")} ★ ({ios.ratingCountDisplay} đánh giá)</span>
              <div className="text-xs text-muted" title={ios.sourceAge && `Bản xem ${ios.sourceAge}`}>
                {ios.country} · <time dateTime={ios.observedAt}>{viDate(ios.observedAt)}</time>
              </div>
            </>
          )}
        </li>
      )}
      {googlePlay && (
        <li>
          <a href={googlePlay} target="_blank" rel="nofollow noopener">{android ? "Android" : "Google Play"}</a>
          {android && (
            <>
              <span> · {android.downloadTier} lượt tải tích lũy</span>
              <div className="text-xs text-muted" title={android.sourceAge && `Bản xem ${android.sourceAge}`}>
                <time dateTime={android.observedAt}>{viDate(android.observedAt)}</time>
              </div>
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
