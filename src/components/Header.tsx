import Link from "next/link";
import { HeaderAccount, LoginLink } from "./HeaderAccount";
import { HeaderNav } from "./HeaderNav";
import { ThemeToggle } from "./ThemeToggle";

export function Header() {
  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background/85 backdrop-blur-xl">
      <div className="mx-auto flex h-14 max-w-[75rem] items-center justify-between gap-3 px-4 sm:px-8 lg:px-12">
        <div className="flex items-center gap-6">
          <Link
            href="/"
            className="inline-flex min-h-10 items-center gap-2 text-[15px] font-bold tracking-[-0.025em] text-foreground transition-opacity duration-150 hover:opacity-80"
            aria-label="Ngach.app"
          >
            <span className="grid size-6 shrink-0 place-items-center rounded-[7px] bg-primary">
              <svg
                aria-hidden="true"
                viewBox="0 0 28 28"
                className="size-4"
                fill="none"
              >
                <rect x="2" y="16" width="6" height="10" rx="1.5" className="fill-primary-foreground/45" />
                <rect x="11" y="10" width="6" height="16" rx="1.5" className="fill-primary-foreground/75" />
                <rect x="20" y="3" width="6" height="23" rx="1.5" className="fill-primary-foreground" />
              </svg>
            </span>
            <span>
              Ngach<span className="font-mono font-medium text-muted">.app</span>
            </span>
          </Link>
          <HeaderNav />
        </div>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          {process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY ? <HeaderAccount /> : <LoginLink />}
        </div>
      </div>
    </header>
  );
}
