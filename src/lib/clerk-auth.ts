import { auth } from "@clerk/nextjs/server";

export async function getVerifiedUser() {
  if (!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY || !process.env.CLERK_SECRET_KEY) return null;
  const { userId } = await auth();
  return userId ? { id: userId } : null;
}
