/**
 * schema.org structured data for template D, a clinical direction or a brand: a CollectionPage with
 * the list of its cards; the page of a brand is about its manufacturer.
 */
import type { DirectionPageModel } from "./direction-model.ts";
import { brandNode, manufacturerNode, type JsonLdNode } from "./jsonld-site.ts";
import { buildCollectionJsonLd } from "./jsonld.ts";

export function buildDirectionJsonLd(input: {
  page: DirectionPageModel;
  locale: "uk" | "en";
  siteUrl: string;
}): JsonLdNode[] {
  const { page, locale, siteUrl } = input;
  const isBrandPage = page.canonicalPath === `/brands/${page.id}`;

  return buildCollectionJsonLd({
    siteUrl,
    locale,
    path: page.canonicalPath,
    name: page.h1,
    description: page.seo.description,
    breadcrumbs: page.breadcrumbs,
    about: isBrandPage
      ? { ...manufacturerNode(siteUrl, page.name), brand: brandNode(siteUrl, page.name) }
      : undefined,
    items: page.jsonLdItems,
    faq: page.faq,
  });
}
