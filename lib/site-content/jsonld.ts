/**
 * schema.org structured data of a page: one graph per page, connected by `@id`.
 *
 *   WebSite ← isPartOf ← page (WebPage, CollectionPage, …) → mainEntity / about → product, list, company
 *                          └→ breadcrumb → BreadcrumbList          FAQPage → isPartOf → page
 *
 * The page `@id` has the language (`/uk/products/x#webpage`), the product `@id` has not (`/products/x#product`).
 * Every value is taken from the page model, so the markup says only what the page shows.
 */
import { withLocale } from "../locale-routing.ts";
import {
  brandNode,
  graphLd,
  manufacturerNode,
  seriesNode,
  websiteId,
  type JsonLdNode,
} from "./jsonld-site.ts";
import type { ProductPageModel } from "./model.ts";

type Locale = "uk" | "en";
type Crumbs = Array<{ label: string; href?: string }>;
type FaqItems = { items: Array<{ q: string; a: string }> };

function absoluteUrl(siteUrl: string, path: string): string {
  return path.startsWith("http") ? path : `${siteUrl}${path}`;
}

/** Levels without a page of their own are left out: a breadcrumb item needs a URL. */
function breadcrumbNode(breadcrumbs: Crumbs, url: string, siteUrl: string): JsonLdNode {
  const crumbs = breadcrumbs
    .map((crumb, index, all) => ({
      name: crumb.label,
      item: index === all.length - 1 ? url : crumb.href ? absoluteUrl(siteUrl, crumb.href) : undefined,
    }))
    .filter((crumb) => crumb.item);
  return {
    "@type": "BreadcrumbList",
    "@id": `${url}#breadcrumb`,
    itemListElement: crumbs.map((crumb, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: crumb.name,
      item: crumb.item,
    })),
  };
}

function faqNode(faq: FaqItems): JsonLdNode {
  return {
    "@type": "FAQPage",
    mainEntity: faq.items.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };
}

/** Breadcrumbs and questions as documents of their own: the (hidden) clinical pages print them without a graph. */
export function breadcrumbListLd(breadcrumbs: Crumbs, url: string, siteUrl: string): JsonLdNode {
  return { "@context": "https://schema.org", ...breadcrumbNode(breadcrumbs, url, siteUrl) };
}

export function faqPageLd(faq: FaqItems): JsonLdNode {
  return { "@context": "https://schema.org", ...faqNode(faq) };
}

export type PageJsonLdInput = {
  siteUrl: string;
  locale: Locale;
  /** Path without the language: `/products/d-10`. */
  path: string;
  type?: "WebPage" | "CollectionPage" | "ContactPage" | "AboutPage";
  name: string;
  description: string;
  /** Absent on the home page. */
  breadcrumbs?: Crumbs;
  /** A node, or a reference to one that the layout prints (`{ "@id": … }`). */
  mainEntity?: JsonLdNode;
  about?: JsonLdNode | JsonLdNode[];
  faq?: FaqItems;
};

/** The graph of any page; the builders below and the static pages use it. */
export function buildPageJsonLd(input: PageJsonLdInput): JsonLdNode[] {
  const { siteUrl, locale, path, type = "WebPage", name, description, breadcrumbs, mainEntity, about, faq } = input;
  const url = `${siteUrl}${withLocale(locale, path)}`;
  const id = `${url}#webpage`;

  return [
    graphLd([
      {
        "@type": type,
        "@id": id,
        url,
        name,
        description,
        inLanguage: locale,
        isPartOf: { "@id": websiteId(siteUrl) },
        ...(breadcrumbs ? { breadcrumb: { "@id": `${url}#breadcrumb` } } : {}),
        ...(about ? { about } : {}),
        ...(mainEntity ? { mainEntity } : {}),
      },
      ...(breadcrumbs ? [breadcrumbNode(breadcrumbs, url, siteUrl)] : []),
      ...(faq ? [{ ...faqNode(faq), "@id": `${url}#faq`, isPartOf: { "@id": id } }] : []),
    ]),
  ];
}

/**
 * A page that lists other pages or its own sections. The items are plain links: the things behind them
 * are described on their own pages. `url` is a path with the language, or an anchor of this page.
 */
export function buildCollectionJsonLd(
  input: Omit<PageJsonLdInput, "type" | "mainEntity"> & { items: Array<{ name: string; url?: string }> },
): JsonLdNode[] {
  const { items, ...page } = input;
  const { siteUrl } = page;
  const pageUrl = `${siteUrl}${withLocale(page.locale, page.path)}`;
  const itemUrl = (url: string) => (url.startsWith("#") ? `${pageUrl}${url}` : absoluteUrl(siteUrl, url));

  return buildPageJsonLd({
    ...page,
    type: "CollectionPage",
    mainEntity: items.length
      ? {
          "@type": "ItemList",
          numberOfItems: items.length,
          itemListElement: items.map((item, index) => ({
            "@type": "ListItem",
            position: index + 1,
            name: item.name,
            ...(item.url ? { url: itemUrl(item.url) } : {}),
          })),
        }
      : undefined,
  });
}

export function productId(siteUrl: string, path: string): string {
  return `${siteUrl}${path}#product`;
}

/** The rows of the specification and storage tables, as the same strings. */
function productProperties(page: ProductPageModel): JsonLdNode[] {
  const { specs, storage, testMenu } = page;
  // "CLIA test menu: 278 parameters" is a fact of the series, not of the model (see `seriesNode`).
  const menuSize = testMenu?.bigNumber?.value;
  const specRows = [...(specs?.rows ?? []), ...(specs?.fullRows ?? [])].filter(
    (row) => !menuSize || row.value.split(/\s/)[0] !== menuSize,
  );
  const property = (name: string, value: string, caption?: string): JsonLdNode => ({
    "@type": "PropertyValue",
    name,
    value,
    // The caption limits the figures ("data for the Assayed Multiqual Control"), so it stays with them.
    ...(caption ? { description: caption } : {}),
  });

  return [
    ...specRows.map((row) => property(row.label, row.value, specs?.caption)),
    ...(storage?.rows ?? []).map((row) =>
      property(row.label, [row.value, row.detail].filter(Boolean).join(", "), storage?.caption),
    ),
  ];
}

/**
 * The product itself. `ProductModel` is schema.org's "datasheet or vendor specification of a product": what a page
 * without prices is. It carries no `offers`, rating or availability, because the site states none; a plain `Product`
 * would ask Google for a product result that requires one of them.
 */
function productNode(page: ProductPageModel, locale: Locale, siteUrl: string): JsonLdNode {
  const category = page.breadcrumbs.at(-2)?.label;
  const properties = productProperties(page);
  const series = seriesNode(siteUrl, page.name);
  const menu = page.testMenu;
  const menuUrl = menu?.cta && absoluteUrl(siteUrl, menu.cta.href);

  return {
    "@type": "ProductModel",
    "@id": productId(siteUrl, page.canonicalPath),
    name: page.name,
    description: page.hero.lead,
    url: `${siteUrl}${withLocale(locale, page.canonicalPath)}`,
    ...(page.hero.imageSrc ? { image: absoluteUrl(siteUrl, page.hero.imageSrc) } : {}),
    ...(category ? { category } : {}),
    brand: brandNode(siteUrl, page.brand),
    manufacturer: manufacturerNode(siteUrl, page.brand),
    ...(series
      ? {
          isVariantOf: {
            ...series,
            ...(menu && menuUrl
              ? { subjectOf: { "@type": "CollectionPage", "@id": `${menuUrl}#webpage`, url: menuUrl, name: menu.title } }
              : {}),
          },
        }
      : {}),
    ...(properties.length ? { additionalProperty: properties } : {}),
    ...(page.documents
      ? {
          subjectOf: page.documents.items.map((doc) => ({
            "@type": "DigitalDocument",
            name: doc.title,
            url: doc.href,
            ...(/англійською|English/.test(doc.meta ?? "") ? { inLanguage: "en" } : {}),
            ...(/\.pdf($|\?)/i.test(doc.href) ? { encodingFormat: "application/pdf" } : {}),
          })),
        }
      : {}),
  };
}

export function buildJsonLd(input: { page: ProductPageModel; locale: Locale; siteUrl: string }): JsonLdNode[] {
  const { page, locale, siteUrl } = input;
  return buildPageJsonLd({
    siteUrl,
    locale,
    path: page.canonicalPath,
    name: page.hero.h1,
    description: page.seo.description,
    breadcrumbs: page.breadcrumbs,
    mainEntity: productNode(page, locale, siteUrl),
    faq: page.faq,
  });
}

/** Serialises for a <script> tag; `<` is escaped so content cannot close the tag. */
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
