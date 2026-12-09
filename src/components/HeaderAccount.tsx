"use client";

import { useAuth, UserButton } from "@clerk/nextjs";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { loginHref } from "@/lib/auth-links";

export function LoginLink() {
  const pathname = usePathname() ?? "/";

  return (
    <Link
      href={loginHref(pathname)}
      prefetch={false}
      className="inline-flex min-h-11 items-center rounded-lg bg-accent px-4 text-sm font-semibold text-accent-foreground transition-[background-color,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-accent-hover active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
    >
      Đăng nhập
    </Link>
  );
}

export function HeaderAccount() {
  const { isSignedIn } = useAuth();
  return isSignedIn ? <UserButton /> : <LoginLink />;
}
