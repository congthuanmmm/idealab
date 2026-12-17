import { NextResponse, type NextFetchEvent, type NextRequest } from "next/server";
import { clerkMiddleware } from "@clerk/nextjs/server";

const handleClerk = clerkMiddleware();

export function middleware(req: NextRequest, event: NextFetchEvent) {
  return process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY && process.env.CLERK_SECRET_KEY
    ? handleClerk(req, event)
    : NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/auth/login", "/api/bo-chon-ngach", "/api/product-briefs/:path*"],
};
