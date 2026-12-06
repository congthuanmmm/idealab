import type { Metadata } from "next";
import Link from "next/link";
import { Header } from "@/components/Header";

export const metadata: Metadata = {
  title: "Điều khoản sử dụng",
  description: "Điều khoản sử dụng danh mục, Cẩm nang và các công cụ của Ngach.app.",
  alternates: { canonical: "/dieu-khoan" },
};

export default function TermsPage() {
  return (
    <>
      <Header />
      <main className="mx-auto max-w-3xl space-y-5 px-4 py-10 leading-relaxed">
        <h1 className="text-3xl font-bold">Điều khoản sử dụng</h1>
        <p>Ngach.app cung cấp dữ liệu tham khảo để bạn tìm hiểu các ngách app và SaaS. Bạn có thể đọc nội dung công khai và đăng nhập để dùng Bộ chọn ngách và xem báo cáo thị trường.</p>
        <h2 className="text-xl font-bold">Nguồn dữ liệu và liên kết</h2>
        <p>Số liệu phản ánh kỳ và nguồn được ghi kèm. Thông tin có thể thay đổi theo thời gian. Hãy đối chiếu với nguồn gốc trước khi ra quyết định. Một số liên kết Visit Site có thể là affiliate và giúp Ngach.app nhận hoa hồng.</p>
        <h2 className="text-xl font-bold">Sử dụng tài khoản</h2>
        <p>Hãy sử dụng tài khoản bạn có quyền truy cập. Các chức năng đăng nhập và dữ liệu sử dụng được mô tả trong <Link href="/quyen-rieng-tu" className="underline">Chính sách quyền riêng tư</Link>.</p>
      </main>
    </>
  );
}
