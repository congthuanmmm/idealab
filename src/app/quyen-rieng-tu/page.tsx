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
      <main className="mx-auto max-w-3xl space-y-5 px-4 py-10 leading-relaxed">
        <h1 className="text-3xl font-bold">Chính sách quyền riêng tư</h1>
        <p>Ngach.app tại ngach.app cung cấp danh mục ý tưởng và Cẩm nang công khai. Bộ chọn ngách và báo cáo thị trường yêu cầu đăng nhập.</p>
        <h2 className="text-xl font-bold">Đăng nhập bằng Google</h2>
        <p>Clerk quản lý tài khoản và phiên đăng nhập. Khi bạn đăng nhập qua Google, Clerk có thể nhận thông tin hồ sơ cơ bản như định danh tài khoản, tên, email và ảnh đại diện. Ngach.app dùng định danh phiên để kiểm tra quyền sử dụng các tính năng trên. Ngach.app không yêu cầu đọc Gmail, Drive hay danh bạ và không dùng dữ liệu đăng nhập để gửi email marketing.</p>
        <h2 className="text-xl font-bold">Dữ liệu sử dụng</h2>
        <p>Ngach.app có thể ghi lượt lọc ngách, mở ngách và bấm Visit Site để đo mức sử dụng. Bản ghi có thể gồm trang giới thiệu, thời gian, sản phẩm hoặc ngách và quốc gia suy ra ở mức tổng quát. Các bảng đo lường của Ngach.app không lưu email hoặc định danh tài khoản Google.</p>
        <h2 className="text-xl font-bold">Cookie và dịch vụ bên ngoài</h2>
        <p>Clerk dùng cookie để duy trì phiên. Vercel cung cấp hạ tầng web. Khi tính năng đo lường được cấu hình, Supabase có thể lưu sự kiện. Khi bạn bấm Visit Site hoặc liên kết nguồn, website đích áp dụng chính sách riêng của họ.</p>
      </main>
    </>
  );
}
