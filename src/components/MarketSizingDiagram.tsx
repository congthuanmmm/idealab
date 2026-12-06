import type { MarketReport } from "@/lib/market-reports";

const number = new Intl.NumberFormat("vi-VN");

export function MarketSizingDiagram({ sizing }: { sizing: MarketReport["sizing"] }) {
  const { estimate, scenario } = sizing;
  const amounts = estimate && [
    estimate.needShare.map((fit) => estimate.populationBase * fit * estimate.price),
    estimate.needShare.map((fit) => estimate.populationBase * fit * estimate.eligibilityShare * estimate.serviceableShare * estimate.price),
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
    <figure className="mt-5 rounded-2xl border border-border bg-card p-4 sm:p-6" aria-labelledby="market-sizing-caption">
      <div className="grid items-center gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
        <div className="relative mx-auto aspect-square w-full max-w-[16rem] md:max-w-[19rem]" aria-hidden="true">
          <div className="absolute inset-0 rounded-full border border-indigo-300 bg-indigo-100 dark:border-indigo-400/50 dark:bg-indigo-950" />
          <div className="absolute bottom-0 left-1/2 aspect-square w-3/4 -translate-x-1/2 rounded-full border border-indigo-400 bg-indigo-200 dark:border-indigo-400/65 dark:bg-indigo-900" />
          <div className="absolute bottom-0 left-1/2 aspect-square w-[48%] -translate-x-1/2 rounded-full border border-indigo-500 bg-indigo-600 dark:border-indigo-400 dark:bg-indigo-600" />
          <span className="absolute inset-x-0 top-[10%] text-center text-lg font-bold text-indigo-950 dark:text-indigo-100">TAM</span>
          <span className="absolute inset-x-0 top-[34%] text-center text-lg font-bold text-indigo-950 dark:text-indigo-100">SAM</span>
          <span className="absolute inset-x-0 top-[67%] text-center text-lg font-bold text-white">SOM</span>
        </div>
        <dl className="divide-y divide-border text-sm">
          {scopes.map(([key, label, detail], index) => (
            <div key={key} className="py-3 first:pt-0 last:pb-0">
              <dt className="font-bold">{key} · {label}</dt>
              <dd className="mt-0.5 font-bold tabular-nums text-indigo-800 dark:text-indigo-200">
                {amounts?.[index] ?? "Chưa đủ dữ liệu"}
              </dd>
              <dd className="text-muted">{detail}</dd>
            </div>
          ))}
        </dl>
      </div>
      <figcaption id="market-sizing-caption" className="mt-4 text-sm text-muted">
        {estimate && `Ước tính theo kịch bản · ${estimate.scope}. `}
        {estimate?.oneTimePurchase && "Doanh thu gộp từ giao dịch một lần trong 12 tháng. "}
        Các vòng minh họa phạm vi thị trường. Kích thước vòng không biểu thị giá trị.
      </figcaption>
      {!estimate && scenario && (
        <div className="mt-4 rounded-lg border border-border bg-background p-3 text-sm">
          <p className="font-bold">Kịch bản vận hành 12 tháng · Giả định</p>
          <p className="mt-1 tabular-nums">
            {number.format(scenario.customers)} khách × {number.format(scenario.usdPerCustomer)} USD/khách
            {" = "}<strong>{number.format(scenario.customers * scenario.usdPerCustomer)} USD</strong> trước chi phí.
          </p>
        </div>
      )}
    </figure>
  );
}
