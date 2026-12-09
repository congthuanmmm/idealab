"use client";

import { SignOutButton } from "@clerk/nextjs";

export function ClerkSignOutButton({ redirectUrl }: { redirectUrl: string }) {
  return (
    <SignOutButton redirectUrl={redirectUrl}>
      <button
        type="button"
        className="inline-flex min-h-11 cursor-pointer items-center text-sm font-medium text-muted underline underline-offset-4 transition-colors duration-200 hover:text-foreground"
      >
        Đăng xuất
      </button>
    </SignOutButton>
  );
}
