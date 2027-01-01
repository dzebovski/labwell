/**
 * schema.org structured data for groups (G), test menus (C1), overviews (C2) and the services page.
 * Each is the page graph of `jsonld.ts` with its own list or subject.
 */
import { getProduct } from "../catalog.ts";
import { withLocale } from "../locale-routing.ts";
import type { GroupPageModel } from "./group-model.ts";
import { brandNode, countryLd, organizationId, seriesNode, type JsonLdNode } from "./jsonld-site.ts";
import { buildCollectionJsonLd, buildPageJsonLd, productId } from "./jsonld.ts";
import type { TestMenuPageModel } from "./menu-model.ts";
import type { OverviewPageModel } from "./overview-model.ts";
import type { ServicesPageContent } from "./schema-static-pages.ts";

type Locale = "uk" | "en";
type Input<Page> = { page: Page; locale: Locale; siteUrl: string };

/** What the page models of all three templates share. */
function pageFields({ page, locale, siteUrl }: Input<GroupPageModel | TestMenuPageModel | OverviewPageModel>) {
  return {
    siteUrl,
    locale,
    path: page.canonicalPath,
    name: page.hero.h1,
    description: page.seo.description,
    breadcrumbs: page.breadcrumbs,
    faq: page.faq,
  };
}

/** The live instrument a reagents page belongs to ("Reagents for D-10" → D-10), from the catalog. */
function parentInstrument({ page, locale, siteUrl }: Input<GroupPageModel>): JsonLdNode | undefined {
  const parent = getProduct(getProduct(page.slug)?.parent ?? "");
  return parent && {
    "@type": "ProductModel",
    "@id": productId(siteUrl, parent.path),
    name: parent.navLabel[locale],
    url: `${siteUrl}${withLocale(locale, parent.path)}`,
  };
}

export function buildGroupJsonLd(input: Input<GroupPageModel>): JsonLdNode[] {
  return buildCollectionJsonLd({
    ...pageFields(input),
    about: parentInstrument(input) ?? brandNode(input.siteUrl, input.page.brand),
    items: (input.page.items?.items ?? []).map((item) => ({ name: item.h3, url: `#${item.anchor}` })),
  });
}

/** The list holds the groups of tests, not the tests: some of those are only announced by the manufacturer. */
export function buildTestMenuJsonLd(input: Input<TestMenuPageModel>): JsonLdNode[] {
  const { page, siteUrl } = input;
  return buildCollectionJsonLd({
    ...pageFields(input),
    about: seriesNode(siteUrl, page.name) ?? brandNode(siteUrl, page.brand),
    items: page.groups.map((group) => ({ name: group.name, url: `#group-${group.id}` })),
  });
}

export function buildOverviewJsonLd(input: Input<OverviewPageModel>): JsonLdNode[] {
  const { page, siteUrl } = input;
  return buildCollectionJsonLd({
    ...pageFields(input),
    about: seriesNode(siteUrl, page.name) ?? brandNode(siteUrl, page.brand),
    items: (page.cards?.models ?? []).map((model) => ({ name: model.title, url: model.href })),
  });
}

export function buildServicesJsonLd(input: {
  content: ServicesPageContent;
  breadcrumbs: Array<{ label: string; href?: string }>;
  locale: Locale;
  siteUrl: string;
}): JsonLdNode[] {
  const { content, breadcrumbs, locale, siteUrl } = input;
  const path = "/services";
  return buildPageJsonLd({
    siteUrl,
    locale,
    path,
    name: content.h1,
    description: content.seo.description,
    breadcrumbs,
    about: content.services.map((service) => ({
      "@type": "Service",
      "@id": `${siteUrl}${path}#${service.id}`,
      name: service.title,
      description: service.text,
      url: `${siteUrl}${withLocale(locale, path)}#${service.id}`,
      provider: { "@id": organizationId(siteUrl) },
      areaServed: countryLd(locale),
    })),
    faq: { items: content.faq.items.map((item) => ({ q: item.question, a: item.answer })) },
  });
}
