/* eslint-disable unicorn/prefer-string-raw */
/* eslint-disable import/no-unused-modules */
import { NextFetchEvent, NextRequest, NextResponse } from "next/server";

import { getSessionCookie } from "better-auth/cookies";

import { env } from "./env";
import { createServerLogger } from "./lib/logger/server";

const authRoutes = new Set([
  "/sign-in",
  "/sign-up",
  "/two-factor",
  "/reset-password",
  "/forgot-password",
]);

export default async function middleware(request: NextRequest, event: NextFetchEvent) {
  const sessionCookie = getSessionCookie(request);

  let logger: ReturnType<typeof createServerLogger> | null = null;

  if (env.NODE_ENV === "production") {
    logger = createServerLogger("middleware", request);

    await logger.middleware(request, { logRequestDetails: ["body", "nextUrl"] });
  }

  const pathName = request.nextUrl.pathname;

  const isAuthRoute = authRoutes.has(pathName);

  if (!sessionCookie) {
    if (isAuthRoute) {
      return NextResponse.next();
    }

    const url = new URL("/sign-in", request.url);

    url.searchParams.set("redirect_url", pathName);

    event.waitUntil(logger?.flush() ?? Promise.resolve());
    return NextResponse.redirect(url);
  }

  if (isAuthRoute) {
    const url = new URL("/", request.url);

    url.searchParams.set("redirect_url", pathName);

    event.waitUntil(logger?.flush() ?? Promise.resolve());
    return NextResponse.redirect(url);
  }

  event.waitUntil(logger?.flush() ?? Promise.resolve());
  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|.*\\.svg|sitemap.xml|robots.txt|_betterstack).*)",
  ],
};
