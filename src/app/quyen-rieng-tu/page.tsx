import type { Metadata } from "next";
import { Header } from "@/components/Header";

export const metadata: Metadata = {
  title: "Chính sách quyền riêng tư",
  description: "Cách Ngach.app xử lý thông tin đăng nhập và dữ liệu sử dụng trên ngach.app.",
  alternates: { canonical: "/quyen-rieng-tu" },
};

export default function PrivacyPage() {
  return (
    <>
      <Header />
      <main className="mx-auto max-w-3xl space-y-6 px-4 pt-8 pb-16 text-base leading-[1.7] text-muted">
        <h1 className="text-center text-3xl font-extrabold leading-[1.12] tracking-[-0.03em] text-foreground sm:text-4xl">
          Chính sách quyền riêng tư
        </h1>
        <p className="max-w-[65ch]">
          Ngach.app tại ngach.app cung cấp danh mục ý tưởng và Cẩm nang công khai. Bộ chọn ngách và báo cáo thị trường yêu cầu đăng nhập.
        </p>
        <h2 className="pt-2 text-xl font-bold tracking-[-0.02em] text-foreground">Đăng nhập bằng Google</h2>
        <p className="max-w-[65ch]">
          Clerk quản lý tài khoản và phiên đăng nhập. Khi bạn đăng nhập qua Google, Clerk có thể nhận thông tin hồ sơ cơ bản như định danh tài khoản, tên, email và ảnh đại diện. Ngach.app dùng định danh phiên để kiểm tra quyền sử dụng các tính năng trên. Ngach.app không yêu cầu đọc Gmail, Drive hay danh bạ và không dùng dữ liệu đăng nhập để gửi email marketing.
        </p>
        <h2 className="pt-2 text-xl font-bold tracking-[-0.02em] text-foreground">Dữ liệu sử dụng</h2>
        <p className="max-w-[65ch]">
          Ngach.app có thể ghi lượt lọc ngách, mở ngách và bấm Xem trang để đo mức sử dụng. Bản ghi có thể gồm trang giới thiệu, thời gian, sản phẩm hoặc ngách và quốc gia suy ra ở mức tổng quát. Các bảng đo lường của Ngach.app không lưu email hoặc định danh tài khoản Google.
        </p>
        <h2 className="pt-2 text-xl font-bold tracking-[-0.02em] text-foreground">Cookie và dịch vụ bên ngoài</h2>
        <p className="max-w-[65ch]">
          Clerk dùng cookie để duy trì phiên. Vercel cung cấp hạ tầng web. Khi tính năng đo lường được cấu hình, Supabase có thể lưu sự kiện. Khi bạn bấm Xem trang hoặc liên kết nguồn, website đích áp dụng chính sách riêng của họ.
        </p>
      </main>
    </>
  );
}
