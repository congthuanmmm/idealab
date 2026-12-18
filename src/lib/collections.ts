import { listIdeas, listProducts, type ProductWithIdea } from "./content";
import { COMPETITION_VI, MONETIZATION_VI, PLATFORM_VI, monthlyVisits } from "./format";
import { getMarketReport } from "./market-reports";
import { revenueComparableUsd } from "./product-metrics";
import type { Idea } from "./schema";

export type CollectionFaq = { q: string; a: string };

type CollectionBase = {
  slug: string;
  title: string;
  shortTitle: string;
  description: string;
  lead: string;
  updatedAt: string;
  countLabel: string;
  takeaways: string[];
  faq: CollectionFaq[];
};

export type ProductCollection = CollectionBase & {
  mode: "products";
  products: ProductWithIdea[];
};

export type NicheCollection = CollectionBase & {
  mode: "niches";
  ideas: (Idea & { hasReport: boolean; revenueCount: number; trafficCount: number })[];
};

export type TopCollection = ProductCollection | NicheCollection;

const compareVi = (a: string, b: string) => a.localeCompare(b, "vi", { numeric: true });

function latestDate(dates: string[]) {
  return dates.reduce((latest, current) => (current > latest ? current : latest), "2026-12-01");
}

function signalScore(product: ProductWithIdea) {
  const rev = revenueComparableUsd(product) !== null ? 4 : 0;
  const traf = product.traffic?.unit === "visits" ? 2 : 0;
  const store = product.storeUrls.appStore || product.storeUrls.googlePlay ? 1 : 0;
  return rev + traf + store;
}

function enrichIdeas(ideas: Idea[]) {
  return ideas.map((idea) => ({
    ...idea,
    hasReport: Boolean(getMarketReport(idea.slug)),
    revenueCount: idea.products.filter((p) => revenueComparableUsd(p) !== null).length,
    trafficCount: idea.products.filter((p) => p.traffic?.unit === "visits").length,
  }));
}

export function listCollections(): TopCollection[] {
  const allIdeas = listIdeas();
  const allProducts = listProducts();
  const enrichedIdeas = enrichIdeas(allIdeas);
  const ideaUpdatedAt = new Map(allIdeas.map((idea) => [idea.slug, idea.updatedAt]));
  const productDates = (list: ProductWithIdea[]) => list.map((p) => ideaUpdatedAt.get(p.idea.slug) ?? "2026-12-01");

  const revenueProducts = allProducts
    .filter((p) => revenueComparableUsd(p) !== null)
    .sort((a, b) => (revenueComparableUsd(b) ?? 0) - (revenueComparableUsd(a) ?? 0) || compareVi(a.name, b.name));

  const trafficProducts = allProducts
    .filter((p) => p.traffic?.unit === "visits")
    .sort((a, b) => {
      const aVisits = monthlyVisits(a) ?? a.traffic?.value ?? 0;
      const bVisits = monthlyVisits(b) ?? b.traffic?.value ?? 0;
      return bVisits - aVisits || compareVi(a.name, b.name);
    })
    .slice(0, 20);

  const fastMvpIdeas = enrichedIdeas
    .filter((idea) => idea.devTimeWeeks.min <= 4)
    .sort((a, b) => a.devTimeWeeks.min - b.devTimeWeeks.min || b.revenueCount - a.revenueCount || compareVi(a.title, b.title));

  const reportIdeas = enrichedIdeas
    .filter((idea) => idea.hasReport)
    .sort((a, b) => b.revenueCount - a.revenueCount || compareVi(a.title, b.title));

  const mobileApps = allProducts
    .filter((p) => p.kind === "app" || Boolean(p.storeUrls.appStore || p.storeUrls.googlePlay))
    .sort((a, b) => signalScore(b) - signalScore(a) || (revenueComparableUsd(b) ?? -1) - (revenueComparableUsd(a) ?? -1) || compareVi(a.name, b.name));

  const topSaas = allProducts
    .filter((p) => p.kind === "saas")
    .sort((a, b) => signalScore(b) - signalScore(a) || (revenueComparableUsd(b) ?? -1) - (revenueComparableUsd(a) ?? -1) || (b.traffic?.value ?? -1) - (a.traffic?.value ?? -1) || compareVi(a.name, b.name))
    .slice(0, 20);

  const subscriptionIdeas = enrichedIdeas
    .filter((idea) => idea.monetization.includes("subscription"))
    .sort((a, b) => b.revenueCount - a.revenueCount || compareVi(a.title, b.title));

  const oneTimeIdeas = enrichedIdeas
    .filter((idea) => idea.monetization.includes("one_time"))
    .sort((a, b) => b.revenueCount - a.revenueCount || compareVi(a.title, b.title));

  const topRevNames = revenueProducts.slice(0, 5).map((p) => p.name).join(", ");
  const topTrafficNames = trafficProducts.slice(0, 5).map((p) => p.name).join(", ");
  const topAppNames = mobileApps.slice(0, 4).map((p) => p.name).join(", ");

  return [
    {
      slug: "saas-app-co-revenue-cong-bo",
      mode: "products",
      title: `Top ${revenueProducts.length} App & SaaS có Revenue công bố năm 2026`,
      shortTitle: "Top App & SaaS có Revenue công bố",
      description: `Danh sách ${revenueProducts.length} sản phẩm App và SaaS có số liệu doanh thu, MRR hoặc ARR công bố kèm đường dẫn nguồn gốc để đối chiếu.`,
      lead: `Trong ${allProducts.length} sản phẩm thuộc ${allIdeas.length} ngách trên Ngach.app, hiện có ${revenueProducts.length} sản phẩm sở hữu số liệu doanh thu, MRR hoặc ARR công bố kèm nguồn đối chiếu công khai. Các đại diện dẫn đầu gồm ${topRevNames}. Bảng dưới đây sắp xếp theo quy mô doanh thu ước tính theo tháng và giữ nguyên đơn vị, kỳ đo cũng như đường dẫn nguồn gốc trong từng mục Xem nhanh.`,
      updatedAt: latestDate(productDates(revenueProducts)),
      countLabel: `${revenueProducts.length} sản phẩm`,
      products: revenueProducts,
      takeaways: [
        "Đa số sản phẩm đạt doanh thu cao tập trung ở các bài toán tạo nội dung AI (video ngắn, ảnh sản phẩm), đếm calo bằng ảnh và công cụ tăng trưởng cho creator/marketer.",
        "Số liệu trong bảng bao gồm cả MRR, ARR và doanh thu kỳ cụ thể (tháng/năm) — hãy nhấn trực tiếp vào từng sản phẩm để kiểm tra đúng loại số liệu và nguồn công bố gốc.",
        "Ưu tiên đối chiếu song song cả Revenue lẫn Lượt truy cập tháng để nhận ra những ngách có tỷ lệ chuyển đổi cao dù traffic chưa quá lớn.",
      ],
      faq: [
        {
          q: "Số liệu Revenue trong bảng xếp hạng này lấy từ đâu?",
          a: "Mỗi số liệu đều đính kèm đường dẫn gốc từ bài công bố của founder, phỏng vấn báo chí, hồ sơ niêm yết công khai hoặc nguồn thống kê SaaS uy tín. Bạn có thể bấm trực tiếp vào tên sản phẩm để mở Xem nhanh và kiểm tra nguồn.",
        },
        {
          q: "Tại sao có sản phẩm ghi MRR, có sản phẩm ghi ARR hoặc doanh thu tháng?",
          a: "Ngach.app giữ nguyên đúng đơn vị mà nguồn gốc công bố thay vì tự suy diễn. Thứ tự xếp hạng quy đổi tạm ARR chia 12 và EUR sang USD chỉ để sắp xếp trực quan.",
        },
      ],
    },
    {
      slug: "san-pham-traffic-cao-nhat",
      mode: "products",
      title: `Top ${trafficProducts.length} sản phẩm SaaS & App có lượt truy cập cao nhất (2026)`,
      shortTitle: "Top sản phẩm có lượt truy cập cao nhất",
      description: `Xếp hạng ${trafficProducts.length} sản phẩm SaaS và App có lượng truy cập website cao nhất trên Ngach.app, kèm kỳ đo và nguồn thống kê.`,
      lead: `Danh sách này tổng hợp ${trafficProducts.length} sản phẩm có lưu lượng truy cập website cao nhất trong danh mục ${allProducts.length} sản phẩm của Ngach.app, nổi bật với ${topTrafficNames}. Quan sát traffic giúp Indie Hacker đánh giá nhu cầu tìm kiếm tự nhiên (SEO/GEO) và độ lớn kênh phân phối web trước khi chọn ngách.`,
      updatedAt: latestDate(productDates(trafficProducts)),
      countLabel: `${trafficProducts.length} sản phẩm`,
      products: trafficProducts,
      takeaways: [
        "Các sản phẩm có traffic hàng triệu lượt/tháng thường tận dụng công cụ miễn phí đầu phễu (free tool), programmatic SEO hoặc nội dung lan truyền trên mạng xã hội.",
        "Một số sản phẩm có traffic vừa phải (10.000–50.000 lượt/tháng) vẫn tạo Revenue rất tốt nhờ giải đúng nhu cầu trả phí cao (B2B hoặc micro-SaaS chuyên sâu).",
        "Kiểm tra nhãn kỳ đo dưới mỗi con số để phân biệt dữ liệu theo tháng dương lịch gần nhất với dữ liệu tham chiếu chưa rõ kỳ đo.",
      ],
      faq: [
        {
          q: "Traffic cao có đồng nghĩa với doanh thu cao không?",
          a: "Không nhất thiết. App tiêu dùng miễn phí hoặc công cụ SEO thường có traffic rất lớn nhưng tỷ lệ trả phí thấp, trong khi SaaS B2B hoặc boilerplate có thể kiếm hàng chục nghìn USD/tháng với vài chục nghìn lượt truy cập.",
        },
        {
          q: "Dữ liệu lượt truy cập được đo bằng nguồn nào?",
          a: "Số liệu lấy từ các nguồn ước tính lưu lượng website bên thứ ba công khai (như Similarweb, Semrush, Vaneform) và đều ghi rõ nguồn cùng ngày ghi nhận trong cửa sổ Xem nhanh.",
        },
      ],
    },
    {
      slug: "y-tuong-mvp-nhanh-2-4-tuan",
      mode: "niches",
      title: `Ý tưởng App & SaaS làm MVP trong 2–4 tuần cho 1 dev (2026)`,
      shortTitle: "Ý tưởng làm MVP nhanh 2–4 tuần",
      description: `Tuyển chọn ${fastMvpIdeas.length} ngách App và SaaS có phạm vi MVP gọn nhẹ, phù hợp cho 1 lập trình viên hoặc Vibe Coder ra mắt trong 2–4 tuần.`,
      lead: `Với solo dev hoặc Vibe Coder muốn kiểm chứng thị trường nhanh mà không bị kẹt hàng tháng ở khâu kỹ thuật, ${fastMvpIdeas.length} ngách dưới đây đều có thời gian dựng bản MVP ước tính từ 2 đến 4 tuần. Mỗi ngách đi kèm danh sách sản phẩm thật đang hoạt động, mức độ cạnh tranh và gợi ý phạm vi MVP tối giản.`,
      updatedAt: latestDate(fastMvpIdeas.map((i) => i.updatedAt)),
      countLabel: `${fastMvpIdeas.length} ngách`,
      ideas: fastMvpIdeas,
      takeaways: [
        "Bắt đầu từ đúng 1 luồng giá trị cốt lõi (ví dụ 1 loại đầu vào → 1 kết quả rõ ràng) thay vì sao chép toàn bộ tính năng của đối thủ đã phát triển 2–3 năm.",
        "Ưu tiên các ngách đã có sẵn Báo cáo thị trường Việt Nam để rút ngắn thời gian khảo sát giá bán và kênh phân phối.",
        "Kết hợp đọc lộ trình 5 bước tại /bat-dau để tránh lỗi code xong mới đi tìm người dùng.",
      ],
      faq: [
        {
          q: "Ước tính 2–4 tuần làm MVP áp dụng cho ai?",
          a: "Ước tính này dành cho 1 lập trình viên hoặc Vibe Coder dùng AI coding assistant và các dịch vụ sẵn có (auth, thanh toán, API AI) để ra mắt bản đầu tiên giải quyết đúng 1 bài toán chính.",
        },
        {
          q: "Nên chọn ngách cạnh tranh thấp hay cạnh tranh cao khi làm MVP nhanh?",
          a: "Ngách cạnh tranh cao đồng nghĩa nhu cầu trả tiền đã được kiểm chứng — nhưng bạn cần thu hẹp vào một tệp khách hàng cụ thể (ví dụ tiếng Việt hoặc một ngành nghề hẹp) thay vì đối đầu trực diện.",
        },
      ],
    },
    {
      slug: "ngach-co-bao-cao-thi-truong-vn",
      mode: "niches",
      title: `${reportIdeas.length} ngách App & SaaS có Báo cáo thị trường Việt Nam (2026)`,
      shortTitle: "Ngách có Báo cáo thị trường VN",
      description: `Tổng hợp ${reportIdeas.length} ngách App và SaaS đã có Báo cáo thị trường Việt Nam chi tiết: ước tính TAM/SAM/SOM, khoảng trống thị trường và độ khó triển khai.`,
      lead: `Ngach.app đã biên soạn Báo cáo thị trường Việt Nam cho ${reportIdeas.length}/${allIdeas.length} ngách App & SaaS. Mỗi báo cáo phân tích nhu cầu nội địa, mức giá phù hợp sức mua Việt Nam, điểm khoảng trống thị trường, độ khó triển khai MVP và kịch bản thử nghiệm thực tế cho đội nhỏ.`,
      updatedAt: latestDate(reportIdeas.map((i) => i.updatedAt)),
      countLabel: `${reportIdeas.length} ngách`,
      ideas: reportIdeas,
      takeaways: [
        "Không phải ngách nào thành công ở Mỹ cũng bán được ngay tại Việt Nam — cần xem kỹ phần sức mua, hành vi thanh toán và kênh kéo khách trong từng báo cáo.",
        "Các ngách như AI đếm calo bằng ảnh, học ngoại ngữ, tạo video ngắn và viết CV có nhu cầu rõ ràng ở cả Việt Nam lẫn thị trường quốc tế.",
        "Dùng điểm Khoảng trống thị trường kết hợp Độ khó triển khai để chọn ngách phù hợp năng lực hiện tại của bạn.",
      ],
      faq: [
        {
          q: "Báo cáo thị trường Việt Nam trên Ngach.app gồm những phần nào?",
          a: "Mỗi báo cáo gồm tóm tắt cơ hội, bằng chứng nhu cầu tại Việt Nam, bản đồ đối thủ, ước tính TAM/SAM/SOM với giả định minh bạch, chấm điểm Khoảng trống & Độ khó (/10), rủi ro và kế hoạch thử nghiệm MVP.",
        },
      ],
    },
    {
      slug: "top-app-mobile-ai",
      mode: "products",
      title: `Top ${mobileApps.length} App Mobile AI có lượt tải & đánh giá nổi bật (2026)`,
      shortTitle: "Top App Mobile AI nổi bật",
      description: `Danh sách ${mobileApps.length} ứng dụng di động AI trên App Store và Google Play kèm điểm sao, bậc lượt tải, Revenue công bố và ngách tương ứng.`,
      lead: `Thị trường mobile app AI đang tăng trưởng mạnh ở các nhóm nhu cầu cá nhân hằng ngày như đếm calo bằng ảnh, học ngoại ngữ và chỉnh ảnh. Bảng dưới đây tổng hợp ${mobileApps.length} sản phẩm có mặt trên App Store hoặc Google Play trong danh mục Ngach.app, tiêu biểu gồm ${topAppNames}, kèm đánh giá thực tế và số liệu doanh thu công bố nếu có.`,
      updatedAt: latestDate(productDates(mobileApps)),
      countLabel: `${mobileApps.length} sản phẩm`,
      products: mobileApps,
      takeaways: [
        "App mobile AI thường kiếm tiền tốt qua mô hình Subscription / In-App Purchase nhờ thói quen mở app hằng ngày (đếm calo, luyện ngoại ngữ).",
        "Quan sát số lượng đánh giá trên App Store và bậc tải Google Play giúp kiểm chứng nhanh nhu cầu thật ngay cả khi founder không công bố doanh thu.",
        "ASO (từ khóa App Store/Google Play) và video ngắn TikTok/Reels là hai kênh kéo người dùng hiệu quả nhất cho nhóm app tiêu dùng.",
      ],
      faq: [
        {
          q: "Làm App Mobile hay Web SaaS dễ ra tiền hơn cho solo dev?",
          a: "Web SaaS dễ phát hành, cập nhật nhanh và không mất 15–30% phí cổng thanh toán của Apple/Google. Ngược lại, App Mobile tận dụng tốt camera, thông báo đẩy và lưu lượng tìm kiếm tự nhiên sẵn có trên App Store / Google Play.",
        },
      ],
    },
    {
      slug: "top-saas-ai-indie-hacker",
      mode: "products",
      title: `Top ${topSaas.length} sản phẩm SaaS AI nổi bật cho Indie Hacker (2026)`,
      shortTitle: "Top sản phẩm SaaS AI cho Indie Hacker",
      description: `Tuyển chọn ${topSaas.length} sản phẩm Web SaaS AI nổi bật nhất trên Ngach.app, xếp hạng theo độ đầy đủ dữ liệu Revenue công bố và lưu lượng truy cập web.`,
      lead: `Tổng hợp ${topSaas.length} sản phẩm Web SaaS nổi bật nhất trong thư viện Ngach.app dành cho Indie Hacker và Vibe Coder nghiên cứu mô hình sản phẩm, định giá và kênh phân phối web. Các sản phẩm được sắp xếp ưu tiên theo mức độ đầy đủ dữ liệu Revenue công bố và lưu lượng truy cập thực tế.`,
      updatedAt: latestDate(productDates(topSaas)),
      countLabel: `${topSaas.length} sản phẩm`,
      products: topSaas,
      takeaways: [
        "Phần lớn Web SaaS indie thành công tập trung vào quy trình làm việc lặp lại của doanh nghiệp nhỏ, creator hoặc lập trình viên (video marketing, chatbot website, đăng bài mạng xã hội, analytics).",
        "Trang web là tài sản phân phối dài hạn: nhiều SaaS trong danh sách có hàng trăm nghìn lượt truy cập tự nhiên mỗi tháng mà không phụ thuộc hoàn toàn vào quảng cáo.",
        "Nhấn vào từng ngách để xem thêm phân tích khách hàng mục tiêu, động lực quay lại và từ khóa SEO gợi ý.",
      ],
      faq: [
        {
          q: "Tiêu chí chọn Top 20 SaaS AI trong danh sách này là gì?",
          a: "Danh sách lọc toàn bộ sản phẩm thuộc loại Web SaaS trên Ngach.app và ưu tiên những sản phẩm có dữ liệu Revenue công bố và lượt truy cập web đã đối chiếu nguồn.",
        },
      ],
    },
    {
      slug: "y-tuong-saas-subscription",
      mode: "niches",
      title: `${subscriptionIdeas.length} ngách App & SaaS mô hình Subscription (doanh thu định kỳ)`,
      shortTitle: "Ngách mô hình Subscription định kỳ",
      description: `Khám phá ${subscriptionIdeas.length} ngách App và SaaS thu phí định kỳ (MRR/ARR) giúp tạo dòng tiền lặp lại bền vững cho Indie Hacker.`,
      lead: `Mô hình thu phí định kỳ (Subscription) là lựa chọn phổ biến nhất của SaaS và App AI vì giúp tích lũy MRR ổn định khi giữ chân được người dùng quay lại. Danh sách dưới đây gồm ${subscriptionIdeas.length} ngách trên Ngach.app đã chứng minh khả năng thu phí theo tháng hoặc năm, kèm thời gian làm MVP và mức độ cạnh tranh.`,
      updatedAt: latestDate(subscriptionIdeas.map((i) => i.updatedAt)),
      countLabel: `${subscriptionIdeas.length} ngách`,
      ideas: subscriptionIdeas,
      takeaways: [
        "Ngách phù hợp Subscription bắt buộc phải có động lực quay lại hằng ngày hoặc hằng tuần (đăng bài, tạo video chiến dịch, theo dõi calo, chăm sóc khách hàng trên web).",
        "Chi phí API AI là biến số sống còn — hãy tính kỹ biên lợi nhuận gộp trên mỗi gói tháng trước khi mở gói 'không giới hạn'.",
        "Bắt đầu với gói tháng đơn giản và 1 gói năm chiết khấu 30–40% để thu sớm dòng tiền nuôi hạ tầng.",
      ],
      faq: [
        {
          q: "Khi nào không nên dùng mô hình Subscription?",
          a: "Nếu người dùng chỉ cần giải quyết nhu cầu 1–2 lần rồi rời đi (như chụp ảnh chân dung hồ sơ, viết CV xin việc), gói trả phí một lần hoặc mua credit sẽ dễ chuyển đổi hơn nhiều so với gói thuê bao tháng.",
        },
      ],
    },
    {
      slug: "y-tuong-saas-tra-phi-mot-lan",
      mode: "niches",
      title: `${oneTimeIdeas.length} ngách App & SaaS mô hình trả phí một lần (One-time)`,
      shortTitle: "Ngách mô hình trả phí một lần",
      description: `Tổng hợp ${oneTimeIdeas.length} ngách App & SaaS bán theo gói trả phí một lần (one-time / credit / boilerplate) dễ chốt đơn cho người mới làm sản phẩm.`,
      lead: `Không phải sản phẩm nào cũng cần thu phí thuê bao hằng tháng. Với ${oneTimeIdeas.length} ngách dưới đây — từ ảnh chân dung AI, thiết kế nội thất đến boilerplate làm SaaS — người dùng sẵn sàng trả tiền một lần ngay khi thấy kết quả rõ ràng, giảm đáng kể rào cản tâm lý 'ngại bị trừ tiền định kỳ'.`,
      updatedAt: latestDate(oneTimeIdeas.map((i) => i.updatedAt)),
      countLabel: `${oneTimeIdeas.length} ngách`,
      ideas: oneTimeIdeas,
      takeaways: [
        "Mô hình trả phí một lần có tỷ lệ chuyển đổi ban đầu cao hơn ở nhóm khách hàng phổ thông và thị trường Việt Nam vì không tạo áp lực gia hạn tự động.",
        "Cần đầu tư mạnh vào kênh tìm kiếm tự nhiên (SEO/ASO) hoặc nội dung lan truyền liên tục để duy trì lượng khách hàng mới mỗi tháng.",
        "Có thể kết hợp gói trả phí một lần cho nhu cầu lẻ và nâng cấp lên gói định kỳ cho nhóm khách hàng doanh nghiệp/agency dùng thường xuyên.",
      ],
      faq: [
        {
          q: "Sản phẩm trả phí một lần có thể tạo doanh thu lớn không?",
          a: "Có. Thực tế nhiều sản phẩm boilerplate (như ShipFast) hay công cụ ảnh AI đạt hàng chục nghìn USD mỗi tháng nhờ biên lợi nhuận cao và nhu cầu mua mới ổn định từ cộng đồng & SEO.",
        },
      ],
    },
  ];
}

export function getCollection(slug: string): TopCollection | undefined {
  return listCollections().find((item) => item.slug === slug);
}

export function formatIdeaMeta(idea: Idea) {
  return {
    platform: PLATFORM_VI[idea.platform],
    monetization: idea.monetization.map((m) => MONETIZATION_VI[m]).join(", "),
    competition: COMPETITION_VI[idea.competition],
  };
}
