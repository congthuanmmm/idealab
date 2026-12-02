import Link from "next/link";
import { ThemeToggle } from "./ThemeToggle";

export function Header() {
  return (
    <header className="mx-auto flex max-w-5xl items-center justify-between px-4 py-5">
      <Link href="/" className="flex items-center gap-2 font-bold">
        <span className="btn-primary grid size-7 place-items-center rounded-md bg-foreground text-sm text-background">IL</span>
        IdeaLab
      </Link>
      <nav className="flex items-center gap-4 text-sm">
        <Link href="/#y-tuong" className="text-muted hover:text-foreground">Ý tưởng</Link>
        <Link href="/#top-san-pham" className="text-muted hover:text-foreground">Top sản phẩm</Link>
        <Link href="/cam-nang" className="text-muted hover:text-foreground">Cẩm nang Vibe Code</Link>
        <Link href="/phuong-phap" className="text-muted hover:text-foreground">Phương pháp</Link>
        <ThemeToggle />
      </nav>
    </header>
  );
}
