import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { isLocale, type Locale } from "@/i18n/config";
import { getRouteTarget, type ContentPage, type RouteTarget } from "@/lib/catalog";
import { createPageMetadata } from "@/lib/page-metadata";
import { getBrandMetadata, getDirectionMetadata } from "@/lib/site-content/directions";
import { hasDirectionContent } from "@/lib/site-content/load";

/** Shared by the catalog routes: 404 for an unknown locale or path. */
export function requireRouteTarget(
  locale: string,
  path: string,
): { locale: Locale; target: RouteTarget } {
  const target = getRouteTarget(path);
  if (!isLocale(locale) || !target) notFound();
  return { locale, target };
}

/** `/brands/{brand}`: the page of a brand, not one of its (hidden) topics. */
export function isBrandOverview(page: ContentPage): boolean {
  return page.kind === "brand" && !page.slug;
}

export function routeMetadata(locale: string, path: string): Metadata {
  const { locale: resolvedLocale, target } = requireRouteTarget(locale, path);
  if (target.type === "page") {
    const { page } = target;
    if (isBrandOverview(page)) return getBrandMetadata(page, resolvedLocale);
    // A page without texts in JSON: only the hidden brand topics.
    const title = page.seoTitle ?? page.navLabel;
    return createPageMetadata(resolvedLocale, title[resolvedLocale], page.description[resolvedLocale], page.path);
  }
  const { category } = target;
  // Directions have their own texts in content/directions/; a restored former one may have none.
  if (hasDirectionContent(category.group.id)) return getDirectionMetadata(category, resolvedLocale);
  return createPageMetadata(resolvedLocale, category.group.label[resolvedLocale], category.path);
}
