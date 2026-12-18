import type { Metadata } from "next";
import { ClerkProvider } from "@clerk/nextjs";
import { JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import Link from "next/link";
import { SITE_URL } from "@/lib/site";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-sans-ui",
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-mono-ui",
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600"],
  display: "swap",
});

const THEME_SCRIPT = `try{if(localStorage.getItem("theme")==="dark")document.documentElement.classList.add("dark")}catch(e){}`;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "Ngach.app - Ý tưởng app & SaaS", template: "%s | Ngach.app" },
  description:
    "Kho ý tưởng app và SaaS miễn phí bằng tiếng Việt, kèm sản phẩm tham khảo và đường dẫn đến nguồn chính thức.",
  openGraph: { siteName: "Ngach.app", locale: "vi_VN", type: "website" },
  icons: {
    icon: [
      { url: "/favicon.svg?v=teal", type: "image/svg+xml" },
      { url: "/favicon.ico?v=teal", type: "image/x-icon", sizes: "16x16 32x32 48x48" },
    ],
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="vi" className={`${plusJakartaSans.variable} ${jetbrainsMono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="flex min-h-screen flex-col antialiased">
        <div className="flex-1">
          {process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY ? <ClerkProvider>{children}</ClerkProvider> : children}
        </div>
        <footer className="border-t border-border bg-background">
          <div className="oa-frame px-4 py-10 text-sm sm:px-8 lg:px-12">
            <div className="grid gap-8 sm:grid-cols-3">
              <div>
                <Link href="/" className="inline-flex items-center gap-2 text-[15px] font-bold tracking-[-0.02em] text-foreground">
                  <span className="grid size-6 shrink-0 place-items-center rounded-[7px] bg-primary">
                    <svg aria-hidden="true" viewBox="0 0 28 28" className="size-4" fill="none">
                      <rect x="2" y="16" width="6" height="10" rx="1.5" className="fill-primary-foreground/45" />
                      <rect x="11" y="10" width="6" height="16" rx="1.5" className="fill-primary-foreground/75" />
                      <rect x="20" y="3" width="6" height="23" rx="1.5" className="fill-primary-foreground" />
                    </svg>
                  </span>
                  <span>
                    Ngach<span className="font-mono font-medium text-muted">.app</span>
                  </span>
                </Link>
                <p className="mt-2.5 max-w-[34ch] text-[13px] leading-relaxed text-muted">
                  Ý tưởng app &amp; SaaS kèm sản phẩm tham khảo có nguồn đối chiếu công khai.
                </p>
              </div>
              <div className="grid grid-cols-2 gap-x-6 gap-y-2">
                <div className="flex flex-col gap-2">
                  <div className="oa-label mb-0.5">Khám phá</div>
                  <Link href="/" className="text-[13px] text-muted transition-colors duration-150 hover:text-foreground">Trang chủ</Link>
                  <Link href="/top" className="text-[13px] text-muted transition-colors duration-150 hover:text-foreground">Bảng xếp hạng</Link>
                  <Link href="/bat-dau" className="text-[13px] text-muted transition-colors duration-150 hover:text-foreground">Bắt đầu</Link>
                  <Link href="/cam-nang" className="text-[13px] text-muted transition-colors duration-150 hover:text-foreground">Cẩm nang Vibe Code</Link>
                </div>
                <div className="flex flex-col gap-2">
                  <div className="oa-label mb-0.5">Minh bạch</div>
                  <Link href="/phuong-phap" className="text-[13px] text-muted transition-colors duration-150 hover:text-foreground">Phương pháp</Link>
                  <Link href="/quyen-rieng-tu" className="text-[13px] text-muted transition-colors duration-150 hover:text-foreground">Quyền riêng tư</Link>
                  <Link href="/dieu-khoan" className="text-[13px] text-muted transition-colors duration-150 hover:text-foreground">Điều khoản</Link>
                </div>
              </div>
              <div className="flex flex-col justify-between gap-2">
                <p className="text-[13px] leading-relaxed text-muted">
                  Ngach.app có thể nhận hoa hồng từ liên kết được đánh dấu Tiếp thị. Số liệu doanh thu và lượt truy cập đều đính kèm nguồn công bố.
                </p>
              </div>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
