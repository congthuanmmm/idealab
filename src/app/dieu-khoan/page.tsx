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
      <main className="mx-auto max-w-3xl space-y-6 px-4 pt-8 pb-16 text-base leading-[1.7] text-muted">
        <h1 className="text-center text-3xl font-extrabold leading-[1.12] tracking-[-0.03em] text-foreground sm:text-4xl">
          Điều khoản sử dụng
        </h1>
        <p className="max-w-[65ch]">
          Ngach.app cung cấp dữ liệu tham khảo để bạn tìm hiểu các ngách app và SaaS. Bạn có thể đọc nội dung công khai và đăng nhập để dùng Bộ chọn ngách và xem báo cáo thị trường.
        </p>
        <h2 className="pt-2 text-xl font-bold tracking-[-0.02em] text-foreground">Nguồn dữ liệu và liên kết</h2>
        <p className="max-w-[65ch]">
          Số liệu phản ánh kỳ và nguồn được ghi kèm. Thông tin có thể thay đổi theo thời gian. Hãy đối chiếu với nguồn gốc trước khi ra quyết định. Một số liên kết Xem trang có thể là tiếp thị (affiliate) và giúp Ngach.app nhận hoa hồng.
        </p>
        <h2 className="pt-2 text-xl font-bold tracking-[-0.02em] text-foreground">Sử dụng tài khoản</h2>
        <p className="max-w-[65ch]">
          Hãy sử dụng tài khoản bạn có quyền truy cập. Các chức năng đăng nhập và dữ liệu sử dụng được mô tả trong{" "}
          <Link href="/quyen-rieng-tu" className="font-medium text-accent underline underline-offset-4 hover:text-accent-hover">
            Chính sách quyền riêng tư
          </Link>
          .
        </p>
      </main>
    </>
  );
}
