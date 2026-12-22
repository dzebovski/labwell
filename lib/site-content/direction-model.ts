/**
 * Template D: what the page of a clinical direction (`/clinical-directions/{id}`) or of a brand (`/brands/{id}`) renders.
 *
 * Cards come from the catalog (`lib/catalog.ts`) and from the pages they point at (key facts of T / G / C pages);
 * nothing is written by hand. They are grouped by section (Equipment, Test menu, …), on a brand page by direction, in taxonomy order. A card
 * without facts shows the product type only. Pure functions: file access sits behind `DirectionSources`
 * (see `direction-sources.ts`).
 */
import type { Brand, BrandLogo } from "../../content/brands.ts";
import type { Locale } from "../../i18n/config.ts";
import { getCategoryTrail, getPageTrail, trailCrumbs, type Crumb, type Trail } from "../breadcrumbs.ts";
import { getBrandSections, getDirectionSections, type Category, type ContentPage, type DirectionSection } from "../catalog.ts";
import { withLocale } from "../locale-routing.ts";
import type { PluralForms } from "../site-navigation.ts";
import { buildContact, buildFaq, link, type ContactModel, type ProductPageModel } from "./model.ts";
import { hasPlaceholder } from "./placeholders.ts";
import type { DirectionContent } from "./schema-directions.ts";
import type { SharedContent } from "./schema.ts";

export type Fact = { value: string; label?: string };
export type CardBrand = { id: string; name: string; logo?: BrandLogo };

export type PageKind = "product" | "group" | "overview" | "test-menu";

/** What the page behind a card says about itself (read from its content file). */
export type PageDetails = {
  kind: PageKind;
  keyFacts: Fact[];
  /** Series group (G): how many models it presents. */
  modelCount?: number;
  /** Test menu (C1): its first figure, e.g. `278` / `parameters, as stated by Snibe`. */
  stat?: Fact;
};

export type DirectionSources = {
  details(page: ContentPage): PageDetails | undefined;
  photo(page: ContentPage): string | undefined;
};

export type DirectionLabels = {
  /** "model in the series" without the number. */
  modelsInSeries: PluralForms;
};

export type PageCard = {
  path: string;
  href: string;
  title: string;
  type: string;
  brand: CardBrand;
  photo?: string;
  facts: Fact[];
  /** Series group, other group, or a product page. */
  kind: PageKind;
};

export type BannerCard = {
  kind: "overview" | "test-menu";
  path: string;
  href: string;
  title: string;
  sub: string;
  stat?: Fact;
  brand: CardBrand;
};

/** Page cards of one section: tiles (products), wide cards (groups, or the only page) and link banners. */
export type CardSection = {
  id: string;
  /** Heading; absent for pages placed in the direction itself. */
  title?: string;
  tiles: PageCard[];
  wide: PageCard[];
  banners: BannerCard[];
  /** Whether tiles reserve a photo zone: false when no tile has a photo (lines). */
  media: boolean;
};

export type DirectionPageModel = {
  id: string;
  canonicalPath: string;
  seo: DirectionContent["seo"];
  h1: string;
  lead: string;
  name: string;
  trail: Trail;
  breadcrumbs: Crumb[];
  /** Logos above the heading: the brands whose pages are in the list. */
  brands: CardBrand[];
  sections: CardSection[];
  faq?: ProductPageModel["faq"];
  labwell: NonNullable<ProductPageModel["labwell"]>;
  contact: ContactModel;
  jsonLdItems: Array<{ name: string; url: string }>;
};

const MAX_FACTS_WITH_PHOTO = 3;
const MAX_FACTS_TEXT_ONLY = 2;

/** Columns of a grid of tiles at the widest layout: one or two tiles fill the row; five and six stay in three columns. */
export function gridColumns(count: number): number {
  if (count <= 2) return Math.max(count, 1);
  if (count === 3 || count === 5 || count === 6) return 3;
  return 4;
}

function toBrand(brand: Brand): CardBrand {
  return { id: brand.id, name: brand.name, logo: brand.logo };
}

function uniqueBrands(brands: readonly CardBrand[]): CardBrand[] {
  return [...new Map(brands.map((brand) => [brand.id, brand])).values()];
}

/** The form of a plural pattern without the number: "{n} model" with n = 4 → "models". */
function pluralLabel(count: number, locale: Locale, forms: PluralForms): string {
  const form = forms[new Intl.PluralRules(locale).select(count)] ?? forms.other;
  return form.replace("{n}", "").trim();
}

/** "up to 180 tests/h" → value "up to 180", label "tests/h"; no number → the whole text as a value. */
export function splitKeySpec(spec: string): Fact {
  const match = /^(.*?\d[\d\s.,]*?)\s+(\D.*)$/u.exec(spec.trim());
  return match ? { value: match[1].trim(), label: match[2].trim() } : { value: spec.trim() };
}

function publishableFacts(facts: readonly Fact[]): Fact[] {
  return facts.filter((fact) => !hasPlaceholder(fact.value) && !(fact.label && hasPlaceholder(fact.label)));
}

function pageFacts(page: ContentPage, details: PageDetails | undefined, locale: Locale, labels: DirectionLabels): Fact[] {
  if (!details) return [];
  if (details.kind === "group" && details.modelCount) {
    const spec = page.keySpec?.[locale];
    return [
      { value: String(details.modelCount), label: pluralLabel(details.modelCount, locale, labels.modelsInSeries) },
      ...(spec ? [splitKeySpec(spec)] : []),
    ];
  }
  return publishableFacts(details.keyFacts);
}

function toPageCard(page: ContentPage, locale: Locale, sources: DirectionSources, labels: DirectionLabels): PageCard {
  const details = sources.details(page);
  return {
    path: page.path,
    href: withLocale(locale, page.path),
    title: page.navLabel[locale],
    type: page.itemType?.[locale] ?? "",
    brand: toBrand(page.brand),
    photo: sources.photo(page),
    facts: pageFacts(page, details, locale, labels),
    kind: details?.kind ?? "product",
  };
}

function toBanner(page: ContentPage, details: PageDetails, locale: Locale): BannerCard {
  return {
    kind: details.kind === "test-menu" ? "test-menu" : "overview",
    path: page.path,
    href: withLocale(locale, page.path),
    title: page.navLabel[locale],
    sub: details.stat?.label ?? page.itemType?.[locale] ?? "",
    stat: details.stat,
    brand: toBrand(page.brand),
  };
}

/**
 * The page cards of a list of pages: a single product → a wide card; otherwise products are tiles and groups
 * are wide cards below them; overviews and test menus become banners.
 */
export function buildPageCards(
  pages: readonly ContentPage[],
  locale: Locale,
  sources: DirectionSources,
  labels: DirectionLabels,
): Pick<CardSection, "tiles" | "wide" | "banners" | "media"> {
  const cards: PageCard[] = [];
  const banners: BannerCard[] = [];

  for (const page of pages) {
    const details = sources.details(page);
    if (details && (details.kind === "overview" || details.kind === "test-menu")) {
      banners.push(toBanner(page, details, locale));
    } else {
      cards.push(toPageCard(page, locale, sources, labels));
    }
  }

  const media = cards.some((card) => card.kind !== "group" && card.photo);
  const cut = (card: PageCard, count: number): PageCard => ({ ...card, facts: card.facts.slice(0, count) });
  const single = cards.filter((card) => card.kind !== "group").length === 1;
  const isWide = (card: PageCard) => single || card.kind === "group";

  return {
    tiles: cards.filter((card) => !isWide(card)).map((card) => cut(card, media ? MAX_FACTS_WITH_PHOTO : MAX_FACTS_TEXT_ONLY)),
    wide: cards.filter(isWide).map((card) => cut(card, MAX_FACTS_WITH_PHOTO)),
    banners,
    media,
  };
}

type PageInput = {
  locale: Locale;
  content: DirectionContent;
  shared: SharedContent;
  /** Text of the invitation under "Get a consultation" (from the home content). */
  contactText: string;
  labels: DirectionLabels & { contactH2: string; askPrefill: string; faqH2: string };
  sources: DirectionSources;
};

export function buildDirectionPage({ category, ...input }: PageInput & { category: Category }): DirectionPageModel {
  return buildPage(input, {
    id: category.group.id,
    canonicalPath: category.path,
    name: category.group.label[input.locale],
    trail: getCategoryTrail(category, input.locale),
    sections: getDirectionSections(category.group.id),
  });
}

/** The page of a brand: its live pages, one section per direction. */
export function buildBrandPage({ page, ...input }: PageInput & { page: ContentPage }): DirectionPageModel {
  return buildPage(input, {
    id: page.brand.id,
    canonicalPath: page.path,
    name: page.brand.name,
    trail: getPageTrail(page.path, input.locale)!,
    sections: getBrandSections(page.brand.id),
  });
}

function buildPage(
  input: PageInput,
  subject: { id: string; canonicalPath: string; name: string; trail: Trail; sections: DirectionSection[] },
): DirectionPageModel {
  const { locale, content, shared, labels, sources } = input;
  const { id, canonicalPath, name, trail } = subject;

  const sections = subject.sections.map((section): CardSection => ({
    id: section.id,
    title: section.label?.[locale],
    ...buildPageCards(section.pages, locale, sources, labels),
  }));
  const listed = sections.flatMap(({ tiles, wide, banners }) => [...tiles, ...wide, ...banners]);

  const contact = buildContact(
    { show: true, h2: labels.contactH2, text: input.contactText, messagePrefill: labels.askPrefill.replace("{name}", name) },
    shared,
  )!;
  const faq = content.faq.length
    ? buildFaq({ show: true, h2: labels.faqH2, items: content.faq }, true, shared, locale)
    : undefined;
  const labwellLink = link(shared.labwell.link, locale);

  return {
    id,
    canonicalPath,
    seo: content.seo,
    h1: content.h1,
    lead: content.lead,
    name,
    trail,
    breadcrumbs: trailCrumbs(trail),
    brands: uniqueBrands(listed.map((item) => item.brand)),
    sections,
    faq,
    labwell: { h2: shared.labwell.h2, link: labwellLink, compact: true, items: shared.labwell.items },
    contact,
    jsonLdItems: listed.map((item) => ({ name: item.title, url: item.href })),
  };
}
