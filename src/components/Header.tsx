import Link from "next/link";
import { HeaderAccount, LoginLink } from "./HeaderAccount";
import { HeaderNav } from "./HeaderNav";
import { ThemeToggle } from "./ThemeToggle";

export function Header() {
  return (
    <header className="sticky top-0 z-30 border-b border-border/80 bg-card/95 backdrop-blur-md">
      <div className="mx-auto grid max-w-[90rem] grid-cols-[1fr_auto_auto] items-center gap-x-2 gap-y-1 px-3 sm:gap-x-4 sm:px-4 py-2.5 md:grid-cols-[auto_1fr_auto] lg:py-2.5">
        <Link
          href="/"
          className="col-start-1 row-start-1 inline-flex min-h-11 items-center gap-1.5 text-lg sm:gap-2.5 sm:text-xl font-extrabold tracking-[-0.03em] text-foreground transition-opacity duration-200 hover:opacity-85"
          aria-label="Ngach.app"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 28 28"
            className="size-6 shrink-0 sm:size-7"
            fill="none"
          >
            <rect x="2" y="16" width="6" height="10" rx="1.75" className="fill-accent/45" />
            <rect x="11" y="10" width="6" height="16" rx="1.75" className="fill-accent/75" />
            <rect x="20" y="3" width="6" height="23" rx="1.75" className="fill-accent" />
          </svg>
          <span>
            Ngach<span className="text-accent">.app</span>
          </span>
        </Link>
        <HeaderNav />
        <div className="col-start-2 row-start-1 flex items-center gap-1 sm:gap-2 md:col-start-3">
          <ThemeToggle />
          {process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY ? <HeaderAccount /> : <LoginLink />}
        </div>
      </div>
    </header>
  );
}
