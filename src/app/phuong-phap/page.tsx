import type { Metadata } from "next";
import { Header } from "@/components/Header";

export const metadata: Metadata = {
  title: "Phương pháp: số liệu lấy từ đâu",
  description: "Cách Ngach.app chọn ngách, chọn sản phẩm, lấy lượt truy cập hằng tháng và doanh thu công bố có nguồn.",
  alternates: { canonical: "/phuong-phap" },
};

const ITEMS: [string, string][] = [
  [
    "Chọn ngách và sản phẩm",
    "Mỗi ngách giới thiệu các sản phẩm thật đang hoạt động, chủ yếu chọn từ TrustMRR (nơi founder kết nối Stripe, RevenueCat... để xác minh doanh thu) và từ App Store / Google Play. Chúng tôi ưu tiên sản phẩm có doanh thu được xác minh, website còn hoạt động và đại diện cho nhiều cách làm khác nhau trong ngách.",
  ],
  [
    "Doanh thu công bố",
    "Cột doanh thu chỉ hiển thị con số đã được công bố công khai, kèm ngày và đường dẫn nguồn để bạn tự kiểm tra. Hiện phần lớn là doanh thu 30 ngày gần nhất được TrustMRR xác minh trực tiếp từ cổng thanh toán. Không có nguồn thì ghi \"Chưa công bố\". Ngach.app không ước tính hay đoán doanh thu.",
  ],
  [
    "Lượt truy cập/tháng",
    "Lượt truy cập là số lượt vào website trong tháng gần nhất theo Similarweb. Nếu Similarweb không có dữ liệu, chúng tôi dùng số lượt truy cập 30 ngày mà founder kết nối Google Analytics trên TrustMRR. Sản phẩm chỉ có app mà chưa có số liệu sẽ ghi \"Chưa có\".",
  ],
  [
    "Phần phân tích",
    "Các đoạn Ý tưởng cốt lõi, Khách hàng sử dụng, Động lực quay lại và từ khóa ASO/SEO được AI viết nháp từ mô tả công khai của sản phẩm, sau đó được biên tập lại. Đây là gợi ý để bạn nghiên cứu tiếp, không phải lời khuyên đầu tư.",
  ],
  [
    "Nút Xem trang",
    "Nút Xem trang dẫn tới trang chủ của sản phẩm. Một số liên kết có thể là tiếp thị (affiliate): Ngach.app có thể nhận hoa hồng nếu bạn mua, giá bạn trả không đổi. Liên kết tiếp thị được đánh dấu rel=\"sponsored\" theo hướng dẫn của Google.",
  ],
  [
    "Tần suất cập nhật",
    "Số liệu được làm mới mỗi tháng. Ngày cập nhật hiển thị ở đầu trang và cuối bảng sản phẩm của từng ngách.",
  ],
];

export default function Methodology() {
  return (
    <>
      <Header />
      <main className="mx-auto max-w-3xl px-4 pt-8 pb-16">
        <h1 className="text-center text-3xl font-extrabold leading-[1.12] tracking-[-0.03em] text-foreground sm:text-4xl">
          Phương pháp
        </h1>
        <p className="mx-auto mt-4 max-w-[65ch] text-center text-base leading-[1.7] text-muted">
          Ngach.app giúp bạn chọn ý tưởng dựa trên số liệu thật. Dưới đây là cách chúng tôi thu thập, kiểm chứng và trình bày từng chỉ số.
        </p>
        <div className="mt-10 divide-y divide-border border-t border-border">
          {ITEMS.map(([h, t]) => (
            <section key={h} className="py-6">
              <h2 className="text-xl font-bold tracking-[-0.02em] text-foreground">{h}</h2>
              <p className="mt-2.5 max-w-[65ch] text-base leading-[1.7] text-muted">{t}</p>
            </section>
          ))}
        </div>
      </main>
    </>
  );
}
