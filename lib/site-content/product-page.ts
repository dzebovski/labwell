import "server-only";

import type { Metadata } from "next";

import { hasTestMenuContent, loadProduct, loadShared, loadTests, type ContentLocale } from "./load.ts";
import { buildProductPage, type ProductPageModel } from "./model.ts";
import { contentMetadata } from "./metadata.ts";
import { mainPhoto } from "./photos.ts";

/** Tests of the menu the product links to ("/test-menus/{slug}"). */
function linkedTests(product: ReturnType<typeof loadProduct>) {
  const related = product.T8_related;
  const slug = related.show ? related.testMenu?.cta?.href.match(/^\/test-menus\/([^/?#]+)/)?.[1] : undefined;
  return slug && hasTestMenuContent(slug) ? loadTests(slug) : undefined;
}

export function getProductPageModel(slug: string, locale: ContentLocale): ProductPageModel {
  const product = loadProduct(slug, locale);
  return buildProductPage({
    product,
    shared: loadShared(locale),
    locale,
    imageSrc: mainPhoto(slug),
    tests: linkedTests(product),
  });
}

/** Metadata of a template T page; see `contentMetadata`. */
export function getProductMetadata(slug: string, locale: ContentLocale): Metadata {
  const { seo, canonicalPath } = getProductPageModel(slug, locale);
  return contentMetadata(seo, canonicalPath, locale);
}
