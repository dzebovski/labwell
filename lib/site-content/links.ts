/**
 * Turns hrefs from `content/` into hrefs that exist on the site today.
 * The content may point at pages that are not built yet; those are mapped to the current address
 * from the catalog (`lib/catalog.ts`, see `currentAddress`) or dropped (`null`), so the page never links to a 404.
 * Pages that exist in `content/` (products, groups, overviews, test menus) are linked as they are,
 * unless they are hidden (`content/hidden.ts`): a hidden page is never linked.
 */
import { isHiddenPath } from "../../content/hidden.ts";
import { getRouteTarget } from "../catalog.ts";
import { retiredListings } from "../legacy-redirects.ts";
import { hasTestMenuContent, productsRouteKind } from "./load.ts";

export type SiteLocale = "uk" | "en";

/** Addresses the content uses → the current addresses of the same material: the listings that were retired. */
export const currentAddress = retiredListings;

const sectionRoots = new Set([
  "/",
  "/brands",
  "/clinical-directions",
  "/services",
  "/about",
  "/contacts",
]);

function prefixed(locale: SiteLocale, path: string) {
  return path === "/" ? `/${locale}` : `/${locale}${path}`;
}

export function isExternal(href: string) {
  return /^https?:\/\//i.test(href);
}

/** Cards, compare columns and links of the content that lead to a hidden page are left out altogether. */
export function pointsToHidden(href: string): boolean {
  return isHiddenPath(href.split("#")[0]);
}

/**
 * @returns the href to render, or `null` when the target does not exist and the
 * text must be shown without a link.
 */
export function resolveHref(href: string, locale: SiteLocale): string | null {
  if (href.startsWith("#") || isExternal(href)) return href;
  if (!href.startsWith("/")) return null;

  // A page from content/ may be linked with an anchor: /products/satlars#satlars-t8.
  const [pathOnly, hash] = href.split("#");
  if (isHiddenPath(pathOnly)) return null;
  const contentPath = pathOnly in currentAddress ? undefined : pathOnly;
  if (contentPath) {
    const productSlug = /^\/products\/([^/]+)$/.exec(contentPath)?.[1];
    const menuSlug = /^\/test-menus\/([^/]+)$/.exec(contentPath)?.[1];
    if ((productSlug && productsRouteKind(productSlug)) || (menuSlug && hasTestMenuContent(menuSlug))) {
      return prefixed(locale, contentPath) + (hash ? `#${hash}` : "");
    }
  }

  const path = currentAddress[href] ?? href;
  if (sectionRoots.has(path) || getRouteTarget(path)) return prefixed(locale, path);

  return null;
}
