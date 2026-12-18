import type { Metadata } from "next";
import { Header } from "@/components/Header";

export const metadata: Metadata = {
  title: "Phương pháp: số liệu lấy từ đâu",
  description: "Cách Ngach.app chọn sản phẩm và đối chiếu nguồn chính thức.",
  alternates: { canonical: "/phuong-phap" },
};

const ITEMS: [string, string][] = [
  [
    "Chọn ngách và sản phẩm",
    "Mỗi ngách giới thiệu các sản phẩm đại diện cho nhiều cách làm khác nhau. Danh mục dùng website của sản phẩm, App Store hoặc Google Play để đối chiếu tên và đường dẫn.",
  ],
  [
    "Lượt truy cập website",
    "Cột lượt truy cập hiển thị số liệu website ước tính từ nguồn bên thứ ba. Mở Xem nhanh để đối chiếu nguồn và ngày ghi nhận. Số chưa xác định được tháng đo được ghi là Chưa rõ kỳ đo. Dấu gạch ngang nghĩa là chưa có số liệu.",
  ],
  [
    "Doanh thu công bố",
    "Cột Revenue ghi loại số liệu, tiền tệ, kỳ hoặc mốc công bố và đường dẫn gốc. Số liệu có thể đến từ founder, press kit, phỏng vấn, hồ sơ bán sản phẩm hoặc nguồn đo công khai. MRR và ARR là doanh thu định kỳ theo tháng và năm. Bảng xếp hạng doanh thu dùng số của tháng dương lịch được ghi rõ trong dữ liệu.",
  ],
  [
    "Chỉ số cửa hàng ứng dụng",
    "Khi có số liệu đủ căn cứ công bố, điểm sao và số lượt đánh giá iOS đi kèm quốc gia và ngày quan sát. Bậc tải trên Google Play là lượt tải tích lũy. Cả hai đều có đường dẫn để đối chiếu trên cửa hàng tương ứng.",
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
    "Ngày cập nhật danh mục hiển thị trên trang ngách. Chỉ số cửa hàng, khi có, đi kèm ngày quan sát riêng.",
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
        <p className="mt-4 text-center text-base leading-[1.7] text-muted">
          Ngach.app giúp bạn tìm ý tưởng qua các sản phẩm đang có trên thị trường.
        </p>
        <div className="mt-10 divide-y divide-border border-t border-border">
          {ITEMS.map(([h, t]) => (
            <section key={h} className="py-6">
              <h2 className="text-xl font-bold tracking-[-0.02em] text-foreground">{h}</h2>
              <p className="mt-2.5 text-base leading-[1.7] text-muted">{t}</p>
            </section>
          ))}
        </div>
      </main>
    </>
  );
}
