import Image from "next/image";
import Link from "next/link";
import { HeaderAccount, LoginLink } from "./HeaderAccount";
import { ThemeToggle } from "./ThemeToggle";

export function Header() {
  return (
    <header className="mx-auto grid max-w-5xl grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1 px-4 py-4 lg:grid-cols-[auto_1fr_auto] lg:gap-y-3 lg:py-5">
      <Link href="/" className="relative col-start-1 row-start-1 block h-12 w-[174px] overflow-hidden rounded-lg max-[374px]:h-9 max-[374px]:w-[131px]" aria-label="Ngach.app">
        <Image src="/brand/ngach-app.png" width={217} height={73} loading="eager" alt="" className="absolute -left-[24px] -top-[13px] max-w-none max-[374px]:-left-[18px] max-[374px]:-top-[10px] max-[374px]:h-auto max-[374px]:w-[163px]" />
      </Link>
      <nav aria-label="Điều hướng chính" className="col-span-2 row-start-2 flex flex-wrap items-center gap-x-4 gap-y-0.5 text-xs font-medium sm:text-sm lg:col-span-1 lg:col-start-2 lg:row-start-1 lg:justify-end [&>a]:inline-flex [&>a]:min-h-11 [&>a]:items-center">
        <Link href="/bat-dau" className="font-semibold text-foreground hover:underline">Bắt đầu</Link>
        <Link href="/#y-tuong" className="text-muted hover:text-foreground">Ý tưởng</Link>
        <Link href="/#top-san-pham" className="text-muted hover:text-foreground">Top sản phẩm</Link>
        <Link href="/cam-nang" className="text-muted hover:text-foreground">Cẩm nang Vibe Code</Link>
        <Link href="/phuong-phap" className="text-muted hover:text-foreground">Phương pháp</Link>
      </nav>
      <div className="col-start-2 row-start-1 flex items-center gap-2 lg:col-start-3">
        <ThemeToggle />
        {process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY ? <HeaderAccount /> : <LoginLink />}
      </div>
    </header>
  );
}
