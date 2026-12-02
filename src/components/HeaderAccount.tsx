"use client";

import { useAuth, UserButton } from "@clerk/nextjs";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { loginHref } from "@/lib/auth-links";

export function LoginLink() {
  const pathname = usePathname();

  return (
    <Link
      href={loginHref(pathname)}
      prefetch={false}
      className="inline-flex min-h-9 items-center rounded-lg bg-blue-700 px-3 font-bold text-white hover:bg-blue-800 dark:bg-blue-300 dark:text-slate-950 dark:hover:bg-blue-200"
    >
      ??ng nh?p
    </Link>
  );
}

export function HeaderAccount() {
  const { isSignedIn } = useAuth();
  return isSignedIn ? <UserButton /> : <LoginLink />;
}
