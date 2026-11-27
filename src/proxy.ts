import { NextResponse, type NextRequest } from "next/server";
import { cookieNames, ONE_YEAR_SECONDS } from "@/config/site";
import { isLocale } from "@/i18n/config";
import { negotiateLocale } from "@/i18n/negotiate";
import { isCurrency, suggestCurrencyForCountry } from "@/lib/currency/config";
import { countryFromHeaders } from "@/lib/currency/geo";

/**
 * Request pipeline (runs before rendering):
 * 1. Locale routing — every page lives under /{locale}. Unprefixed requests are
 *    redirected using the saved preference cookie, then Accept-Language.
 * 2. Currency suggestion — on first contact the visitor's country (from CDN
 *    geo headers) is mapped to a suggested currency and stored in a cookie.
 *    An explicit choice (`elysium_currency`) always wins over the suggestion.
 *
 * Future phases plug in here: session refresh for auth, admin route guards.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const firstSegment = pathname.split("/")[1];

  let response: NextResponse;
  if (isLocale(firstSegment)) {
    response = NextResponse.next();
  } else {
    const saved = request.cookies.get(cookieNames.locale)?.value;
    const locale = isLocale(saved) ? saved : negotiateLocale(request.headers.get("accept-language"));
    const url = request.nextUrl.clone();
    url.pathname = `/${locale}${pathname === "/" ? "" : pathname}`;
    response = NextResponse.redirect(url);
  }

  const chosen = request.cookies.get(cookieNames.currency)?.value;
  const suggested = request.cookies.get(cookieNames.suggestedCurrency)?.value;
  if (!isCurrency(chosen) && !isCurrency(suggested)) {
    const suggestion = suggestCurrencyForCountry(countryFromHeaders(request.headers));
    if (suggestion) {
      response.cookies.set(cookieNames.suggestedCurrency, suggestion, {
        path: "/",
        maxAge: ONE_YEAR_SECONDS,
        sameSite: "lax",
      });
    }
  }

  return response;
}

export const config = {
  // Skip Next internals, API routes and any file with an extension (assets).
  matcher: ["/((?!api|_next/static|_next/image|.*\\..*).*)"],
};
