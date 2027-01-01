import { NextResponse, type NextRequest } from "next/server";

import { locales } from "@/i18n/config";
import {
  LOCALE_COOKIE_NAME,
  resolvePreferredLocale,
} from "@/lib/locale-routing";

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // The design samples have no language and exist only in `next dev` (app/design).
  if (process.env.NODE_ENV === "development" && pathname === "/design") {
    return NextResponse.next();
  }

  const hasLocale = locales.some(
    (locale) => pathname === `/${locale}` || pathname.startsWith(`/${locale}/`),
  );

  if (hasLocale) {
    return NextResponse.next();
  }

  const url = request.nextUrl.clone();
  const preferredLocale = resolvePreferredLocale(
    request.cookies.get(LOCALE_COOKIE_NAME)?.value,
  );
  url.pathname = `/${preferredLocale}${pathname}`;

  return NextResponse.redirect(url);
}

export const config = {
  // `_vercel` and `149e9513-…` are Vercel's own paths on our domain: web analytics and BotID.
  matcher: ["/((?!api|_next/static|_next/image|_vercel|149e9513-01fa-4fb0-aad4-566afd725d1b|favicon.ico|.*\\..*).*)"],
};
