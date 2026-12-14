import { currentUser } from "@clerk/nextjs/server";
import { notFound, redirect } from "next/navigation";
import { cache } from "react";
import { loginHref } from "./auth-links";

export const DEFAULT_ADMIN_EMAIL = "congthuanmmm@gmail.com";

export const adminEmails = (env = process.env.ADMIN_EMAILS) =>
  (env?.trim() ? env : DEFAULT_ADMIN_EMAIL).split(",").map((e) => e.trim().toLowerCase()).filter(Boolean);

export type UserEmail = { emailAddress: string; verified: boolean };

export const isAdminEmail = (emails: UserEmail[], allow = adminEmails()) =>
  emails.some((e) => e.verified && allow.includes(e.emailAddress.trim().toLowerCase()));

export const requireAdmin = cache(async (nextPath: string) => {
  if (!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY || !process.env.CLERK_SECRET_KEY) notFound();
  const user = await currentUser();
  if (!user) redirect(loginHref(nextPath));
  const emails = user.emailAddresses.map((e) => ({ emailAddress: e.emailAddress, verified: e.verification?.status === "verified" }));
  if (!isAdminEmail(emails)) notFound();
  return { id: user.id, email: user.primaryEmailAddress?.emailAddress ?? emails[0]?.emailAddress ?? "" };
});
