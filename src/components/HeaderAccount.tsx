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
      className="inline-flex h-9 items-center rounded-lg bg-primary px-3.5 text-[13px] font-semibold text-primary-foreground transition-colors duration-150 hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
    >
      Đăng nhập
    </Link>
  );
}

export function HeaderAccount() {
  const { isSignedIn } = useAuth();
  return isSignedIn ? <UserButton /> : <LoginLink />;
}
