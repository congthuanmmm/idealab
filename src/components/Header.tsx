import Image from "next/image";
import Link from "next/link";
import { HeaderAccount, LoginLink } from "./HeaderAccount";
import { ThemeToggle } from "./ThemeToggle";

export function Header() {
  return (
    <header className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-x-4 gap-y-3 px-4 py-5">
      <Link href="/" className="flex shrink-0 items-center gap-1.5" aria-label="IdeaLab">
        <Image src="/brand/idealab-mark.svg" width={32} height={32} alt="" />
        <Image src="/brand/idealab-wordmark.svg" width={116} height={24} alt="" />
      </Link>
      <nav className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
        <Link href="/#y-tuong" className="text-muted hover:text-foreground">Ý tưởng</Link>
        <Link href="/#top-san-pham" className="text-muted hover:text-foreground">Top sản phẩm</Link>
        <Link href="/cam-nang" className="text-muted hover:text-foreground">Cẩm nang Vibe Code</Link>
        <Link href="/phuong-phap" className="text-muted hover:text-foreground">Phương pháp</Link>
        <ThemeToggle />
        {process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY ? <HeaderAccount /> : <LoginLink />}
      </nav>
    </header>
  );
}
