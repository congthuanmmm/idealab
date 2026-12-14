import type { Metadata } from "next";
import { ClerkProvider } from "@clerk/nextjs";
import { Inconsolata } from "next/font/google";
import Link from "next/link";
import { SITE_URL } from "@/lib/site";
import "./globals.css";

const inconsolata = Inconsolata({
  variable: "--font-inconsolata",
  subsets: ["latin", "vietnamese"],
  display: "swap",
});

const THEME_SCRIPT = `try{if(localStorage.getItem("theme")==="light")document.documentElement.classList.remove("dark")}catch(e){}`;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "Ngach.app - Ý tưởng app & SaaS có doanh thu thật", template: "%s | Ngach.app" },
  description:
    "Kho ý tưởng app và SaaS miễn phí: mỗi ngách kèm các sản phẩm thật, traffic hằng tháng và doanh thu đã công bố có nguồn.",
  openGraph: { siteName: "Ngach.app", locale: "vi_VN", type: "website" },
  icons: {
    icon: { url: "/favicon.ico?v=ngach", type: "image/x-icon", sizes: "16x16 32x32 48x48" },
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="vi" className={`dark ${inconsolata.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="flex min-h-screen flex-col antialiased">
        <div className="flex-1">
          {process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY ? <ClerkProvider>{children}</ClerkProvider> : children}
        </div>
        <footer className="mt-20 border-t border-border bg-card">
          <div className="mx-auto grid max-w-5xl gap-8 px-4 py-12 text-sm sm:grid-cols-3">
            <div>
              <Link href="/" className="text-base font-extrabold tracking-tight text-foreground">
                Ngach<span className="text-accent">.app</span>
              </Link>
              <p className="mt-2.5 max-w-[32ch] leading-relaxed text-muted">
                Ý tưởng app &amp; SaaS kèm số liệu doanh thu và lượt truy cập có nguồn đối chiếu.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-x-6 gap-y-2">
              <div className="flex flex-col gap-2">
                <div className="font-semibold text-foreground">Khám phá</div>
                <Link href="/" className="text-muted transition-colors duration-200 hover:text-foreground">Trang chủ</Link>
                <Link href="/bat-dau" className="text-muted transition-colors duration-200 hover:text-foreground">Bắt đầu</Link>
                <Link href="/cam-nang" className="text-muted transition-colors duration-200 hover:text-foreground">Cẩm nang Vibe Code</Link>
              </div>
              <div className="flex flex-col gap-2">
                <div className="font-semibold text-foreground">Minh bạch</div>
                <Link href="/phuong-phap" className="text-muted transition-colors duration-200 hover:text-foreground">Phương pháp</Link>
                <Link href="/quyen-rieng-tu" className="text-muted transition-colors duration-200 hover:text-foreground">Quyền riêng tư</Link>
                <Link href="/dieu-khoan" className="text-muted transition-colors duration-200 hover:text-foreground">Điều khoản</Link>
              </div>
            </div>
            <p className="leading-relaxed text-muted">
              Ngach.app có thể nhận hoa hồng từ liên kết được đánh dấu Tiếp thị. Số liệu doanh thu lấy từ nguồn công khai, xem trang Phương pháp.
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
