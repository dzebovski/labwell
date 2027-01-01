import type { MetadataRoute } from "next";

import { defaultLocale, locales, type Locale } from "../i18n/config.ts";
import { getRouteParams } from "./catalog.ts";
import { isRedirectedPath } from "./legacy-redirects.ts";
import { withLocale } from "./locale-routing.ts";
import { PUBLIC_ORIGIN } from "./site-config.ts";
import { listGroupSlugs, listOverviewSlugs, listProductSlugs, listTestMenuSlugs } from "./site-content/load.ts";

/** Public static pages that do not need their own generateStaticParams. */
const staticPaths = [
  "/",
  "/clinical-directions",
  "/brands",
  "/services",
  "/about",
  "/contacts",
  "/privacy",
] as const;

function joinRouteParams(
  prefix: string,
  names: readonly string[],
  params: readonly Record<string, string>[],
): string[] {
  return params.map((entry) => `${prefix}/${names.map((name) => entry[name]).join("/")}`);
}

/**
 * Canonical public paths, using the same registries as the dynamic routes'
 * generateStaticParams functions.
 */
export function listPublicPaths(): string[] {
  const productSlugs = new Set([
    ...getRouteParams("/products", ["slug"]).map(({ slug }) => slug),
    ...listProductSlugs(),
    ...listGroupSlugs(),
    ...listOverviewSlugs(),
  ]);

  const paths = [
    ...staticPaths,
    ...[...productSlugs].map((slug) => `/products/${slug}`),
    ...listTestMenuSlugs().map((slug) => `/test-menus/${slug}`),
    ...joinRouteParams(
      "/clinical-directions",
      ["directionSlug"],
      getRouteParams("/clinical-directions", ["directionSlug"]),
    ),
    ...joinRouteParams(
      "/clinical-directions",
      ["directionSlug", "slug"],
      getRouteParams("/clinical-directions", ["directionSlug", "slug"]),
    ),
    ...joinRouteParams(
      "/brands",
      ["brandSlug"],
      getRouteParams("/brands", ["brandSlug"]),
    ),
    ...joinRouteParams(
      "/brands",
      ["brandSlug", "topicSlug"],
      getRouteParams("/brands", ["brandSlug", "topicSlug"]),
    ),
  ];

  // The lists of content/ hold hidden pages too (content/hidden.ts).
  return [...new Set(paths)].filter((path) => !isRedirectedPath(path));
}

function absoluteUrl(siteUrl: string, path: string): string {
  return new URL(path, `${new URL(siteUrl).origin}/`).toString();
}

function localizedUrls(siteUrl: string, path: string): Record<Locale, string> {
  return Object.fromEntries(
    locales.map((locale) => [locale, absoluteUrl(siteUrl, withLocale(locale, path))]),
  ) as Record<Locale, string>;
}

/**
 * Build one sitemap entry per canonical locale URL, with the same hreflang links as in the page itself.
 * No `lastmod`: the site does not know when a page changed, and a build date would be false.
 */
export function buildSitemap(siteUrl: string): MetadataRoute.Sitemap {
  return listPublicPaths().flatMap((path) => {
    const urls = localizedUrls(siteUrl, path);
    const languages = { ...urls, "x-default": urls[defaultLocale] };
    return locales.map((locale) => ({
      url: urls[locale],
      alternates: { languages },
    }));
  });
}

/**
 * Crawl rules: only the real domain is open. One group for everyone, because all AI crawlers are allowed by the
 * owner's decision; a list of their names would only go out of date.
 */
export function buildRobots(siteUrl: string): MetadataRoute.Robots {
  const { origin } = new URL(siteUrl);
  return {
    rules: origin === PUBLIC_ORIGIN ? { userAgent: "*", allow: "/" } : { userAgent: "*", disallow: "/" },
    sitemap: absoluteUrl(origin, "/sitemap.xml"),
  };
}
