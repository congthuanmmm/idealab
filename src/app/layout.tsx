import type { Metadata } from "next";
import { ClerkProvider } from "@clerk/nextjs";
import { Inconsolata } from "next/font/google";
import Link from "next/link";
import { SITE_URL } from "@/lib/site";
import "./globals.css";

const inconsolata = Inconsolata({
  variable: "--font-inconsolata",
  subsets: ["latin", "vietnamese"],
});

const THEME_SCRIPT = `try{if(localStorage.getItem("theme")==="light")document.documentElement.classList.remove("dark")}catch(e){}`;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "IdeaLab - Ý tưởng app & SaaS có doanh thu thật", template: "%s | IdeaLab" },
  description:
    "Kho ý tưởng app và SaaS miễn phí: mỗi ngách kèm các sản phẩm thật, traffic hằng tháng và doanh thu đã công bố có nguồn.",
  openGraph: { siteName: "IdeaLab", locale: "vi_VN", type: "website" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="vi" className="dark" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className={`${inconsolata.variable} antialiased min-h-screen`}>
        {process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY ? <ClerkProvider>{children}</ClerkProvider> : children}
        <footer className="mt-24 border-t border-border bg-card">
          <div className="mx-auto grid max-w-5xl gap-8 px-4 py-10 text-sm sm:grid-cols-3">
            <div>
              <div className="font-bold">IdeaLab</div>
              <p className="mt-2 text-muted">Ý tưởng app &amp; SaaS kèm số liệu thật, miễn phí.</p>
            </div>
            <div className="flex flex-col gap-1">
              <div className="font-bold">Khám phá</div>
              <Link href="/" className="text-muted hover:text-foreground">Trang chủ</Link>
              <Link href="/phuong-phap" className="text-muted hover:text-foreground">Phương pháp</Link>
              <Link href="/quyen-rieng-tu" className="text-muted hover:text-foreground">Chính sách quyền riêng tư</Link>
              <Link href="/dieu-khoan" className="text-muted hover:text-foreground">Điều khoản sử dụng</Link>
            </div>
            <p className="text-xs text-muted">
              Một số nút Visit Site có thể là link affiliate. IdeaLab có thể nhận hoa hồng mà bạn không phải trả thêm.
              Số liệu doanh thu lấy từ nguồn công khai, xem trang Phương pháp.
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
