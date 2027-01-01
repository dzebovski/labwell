import { isLocale, type Locale } from "../i18n/config.ts";

export const LOCALE_COOKIE_NAME = "labwell-locale";

export function resolvePreferredLocale(cookieValue?: string | null): Locale {
  return cookieValue && isLocale(cookieValue) ? cookieValue : "uk";
}

/** Build a link to a site path in the given locale: withLocale("en", "/products") → "/en/products". */
export function withLocale(locale: Locale, path: string): string {
  return `/${locale}${path === "/" ? "" : path}`;
}

/** Move the current URL to another locale: replace the first segment when it is a locale, otherwise prefix one. */
export function switchLocale(pathname: string, locale: Locale): string {
  const normalizedPath = pathname.startsWith("/") ? pathname : `/${pathname}`;
  const segments = normalizedPath.split("/");

  if (isLocale(segments[1] ?? "")) {
    segments[1] = locale;
    return segments.join("/") || `/${locale}`;
  }

  return withLocale(locale, normalizedPath);
}

/**
 * The address of the current page in the given language. `params` are the route parameters: an address that no
 * page answers is caught by the `[...rest]` route (the 404), has no pair, and leads to the home page.
 */
export function languageVersionPath(
  pathname: string,
  params: Readonly<Record<string, string | string[] | undefined>>,
  locale: Locale,
): string {
  const exists = typeof params.locale === "string" && isLocale(params.locale) && params.rest === undefined;
  return exists ? switchLocale(pathname, locale) : withLocale(locale, "/");
}
