import type { MarketReport } from "@/lib/market-reports";

const number = new Intl.NumberFormat("vi-VN");

export function MarketSizingDiagram({ sizing }: { sizing: MarketReport["sizing"] }) {
  const { estimate, scenario } = sizing;
  const amounts =
    estimate &&
    [
      estimate.needShare.map((fit) => estimate.populationBase * fit * estimate.price),
      estimate.needShare.map(
        (fit) => estimate.populationBase * fit * estimate.eligibilityShare * estimate.serviceableShare * estimate.price,
      ),
      estimate.conversion.map((rate) => estimate.qualifiedProspects * rate * estimate.price),
    ].map((range) => {
      const unit = estimate.currency === "VND" ? "đ" : "USD";
      return `${range.map((value) => number.format(Math.round(value))).join("–")} ${unit}/${estimate.oneTimePurchase ? "12 tháng" : "năm"}`;
    });
  const scopes = [
    ["TAM", "Toàn bộ thị trường mục tiêu", sizing.tam],
    ["SAM", "Phân khúc có thể phục vụ", sizing.sam],
    ["SOM", "Phần có thể giành được", sizing.som],
  ];

  return (
    <figure className="mt-5 rounded-xl border border-border bg-card p-5 sm:p-6" aria-labelledby="market-sizing-caption">
      <div className="grid items-center gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
        <div className="relative mx-auto aspect-square w-full max-w-[15rem] md:max-w-[18rem]" aria-hidden="true">
          <div className="absolute inset-0 rounded-full border border-accent/25 bg-accent-soft" />
          <div className="absolute bottom-0 left-1/2 aspect-square w-3/4 -translate-x-1/2 rounded-full border border-accent/45 bg-accent/25" />
          <div className="absolute bottom-0 left-1/2 aspect-square w-[48%] -translate-x-1/2 rounded-full border border-accent bg-accent" />
          <span className="absolute inset-x-0 top-[10%] text-center text-base font-bold text-foreground">TAM</span>
          <span className="absolute inset-x-0 top-[35%] text-center text-base font-bold text-foreground">SAM</span>
          <span className="absolute inset-x-0 top-[68%] text-center text-base font-bold text-accent-foreground">SOM</span>
        </div>
        <dl className="divide-y divide-border text-sm">
          {scopes.map(([key, label, detail], index) => (
            <div key={key} className="py-3.5 first:pt-0 last:pb-0">
              <dt className="text-base font-bold text-foreground">
                {key} · {label}
              </dt>
              <dd className="mt-0.5 text-base font-bold tabular-nums text-accent">
                {amounts?.[index] ?? "Chưa đủ dữ liệu"}
              </dd>
              <dd className="mt-1 text-sm leading-relaxed text-muted">{detail}</dd>
            </div>
          ))}
        </dl>
      </div>
      <figcaption id="market-sizing-caption" className="mt-5 text-sm leading-relaxed text-muted">
        {estimate && `Ước tính theo kịch bản · ${estimate.scope}. `}
        {estimate?.oneTimePurchase && "Doanh thu gộp từ giao dịch một lần trong 12 tháng. "}
        Các vòng minh họa phạm vi thị trường. Kích thước vòng không biểu thị tỷ lệ giá trị.
      </figcaption>
      {!estimate && scenario && (
        <div className="mt-4 border-t border-border pt-4 text-sm">
          <p className="font-semibold text-foreground">Kịch bản vận hành 12 tháng (giả định)</p>
          <p className="mt-1 tabular-nums text-muted">
            {number.format(scenario.customers)} khách × {number.format(scenario.usdPerCustomer)} USD/khách ={" "}
            <strong className="text-foreground">
              {number.format(scenario.customers * scenario.usdPerCustomer)} USD
            </strong>{" "}
            trước chi phí.
          </p>
        </div>
      )}
    </figure>
  );
}
