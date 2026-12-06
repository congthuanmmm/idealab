import type { Metadata } from "next";
import { Header } from "@/components/Header";

export const metadata: Metadata = {
  title: "Phương pháp: số liệu lấy từ đâu",
  description: "Cách Ngach.app chọn ngách, chọn sản phẩm, lấy traffic hằng tháng và doanh thu công bố có nguồn.",
  alternates: { canonical: "/phuong-phap" },
};

const ITEMS: [string, string][] = [
  ["Chọn ngách và sản phẩm", "Mỗi ngách giới thiệu các sản phẩm thật đang hoạt động, chủ yếu chọn từ TrustMRR (nơi founder kết nối Stripe, RevenueCat... để xác minh doanh thu) và từ App Store / Google Play. Chúng tôi ưu tiên sản phẩm có doanh thu được xác minh, website còn hoạt động và đại diện cho nhiều cách làm khác nhau trong ngách."],
  ["Revenue công bố", "Cột revenue chỉ hiển thị doanh thu đã được công bố công khai, kèm ngày và đường dẫn nguồn để bạn tự kiểm tra. Hiện phần lớn là doanh thu 30 ngày gần nhất được TrustMRR xác minh trực tiếp từ cổng thanh toán. Không có nguồn thì ghi \"Chưa công bố\". Ngach.app không ước tính hay đoán doanh thu."],
  ["Traffic/tháng", "Traffic là số lượt truy cập website trong tháng gần nhất theo Similarweb. Nếu Similarweb không có dữ liệu, chúng tôi dùng số lượt truy cập 30 ngày mà founder kết nối Google Analytics trên TrustMRR. Sản phẩm chỉ có app mà chưa có số liệu sẽ ghi \"Chưa có\"."],
  ["Phần phân tích", "Các đoạn Ý tưởng, Ai dùng, Vì sao quay lại và từ khóa ASO/SEO được AI viết nháp từ mô tả công khai của sản phẩm, sau đó được biên tập lại. Đây là gợi ý để bạn nghiên cứu tiếp, không phải lời khuyên đầu tư."],
  ["Nút Visit Site", "Nút Visit Site dẫn tới trang chủ của sản phẩm. Một số nút có thể là link affiliate: Ngach.app có thể nhận hoa hồng nếu bạn mua, giá bạn trả không đổi. Link affiliate được đánh dấu rel=\"sponsored\" theo hướng dẫn của Google."],
  ["Tần suất cập nhật", "Số liệu được làm mới mỗi tháng. Ngày cập nhật hiển thị ở cuối bảng sản phẩm của từng ngách."],
];

export default function Methodology() {
  return (
    <>
      <Header />
      <main className="mx-auto max-w-3xl px-4">
        <h1 className="mt-6 text-3xl font-bold">Phương pháp</h1>
        <p className="mt-3 text-sm text-muted">Ngach.app muốn giúp bạn chọn ý tưởng dựa trên số liệu thật. Đây là cách chúng tôi lấy và trình bày số liệu.</p>
        <div className="mt-8 space-y-4">
          {ITEMS.map(([h, t]) => (
            <section key={h} className="rounded-xl border border-border bg-card p-5">
              <h2 className="font-bold">{h}</h2>
              <p className="mt-2 text-sm leading-relaxed">{t}</p>
            </section>
          ))}
        </div>
      </main>
    </>
  );
}
