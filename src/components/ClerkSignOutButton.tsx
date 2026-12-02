"use client";

import { SignOutButton } from "@clerk/nextjs";

export function ClerkSignOutButton({ redirectUrl }: { redirectUrl: string }) {
  return (
    <SignOutButton redirectUrl={redirectUrl}>
      <button type="button" className="text-sm text-muted underline">Đăng xuất</button>
    </SignOutButton>
  );
}
