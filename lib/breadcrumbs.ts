/**
 * Breadcrumbs v2: one model for every page. Home → canonical path → current page.
 *
 * - A product page is shown under its clinical direction, wherever the visitor came from (rule 1).
 * - Ancestors are plain links; a level without a page of its own is text (rule 3).
 * - The last level is not a link; for a product with neighbours in its direction it carries a switcher.
 * - The flat list `trailCrumbs` is what schema.org BreadcrumbList is built from, so markup and page agree.
 */
import type { Locale } from "../i18n/config.ts";
import enDictionary from "../i18n/dictionaries/en.json" with { type: "json" };
import ukDictionary from "../i18n/dictionaries/uk.json" with { type: "json" };
import type { Brand } from "../content/brands.ts";
import {
  getBrandPage,
  getCategory,
  getMenuPages,
  getPageByPath,
  type Category,
  type ContentPage,
  type MenuId,
} from "./catalog.ts";
import { withLocale } from "./locale-routing.ts";

export type Crumb = { label: string; href?: string };

export type SwitcherOption = { label: string; meta: string; href: string; current: boolean };

export type TrailSwitcher = {
  /** "Immunoassay · Snibe". */
  title: string;
  options: SwitcherOption[];
  /** "All in Immunoassay →": the page of the direction. */
  all: { label: string; href: string };
};

export type Trail = {
  /** Home and every ancestor, in order. */
  items: Crumb[];
  /** The page itself: never a link. */
  current: Crumb;
  switcher?: TrailSwitcher;
};

const dictionaries = { uk: ukDictionary, en: enDictionary };

function texts(locale: Locale) {
  const dictionary = dictionaries[locale];
  return {
    home: dictionary.pages.home,
    roots: {
      clinical: { label: dictionary.pages.clinicalDirections, path: "/clinical-directions" },
      brands: { label: dictionary.pages.brands, path: "/brands" },
    } satisfies Record<MenuId, { label: string; path: string }>,
    allIn: dictionary.breadcrumbs.allIn,
  };
}

function homeCrumb(locale: Locale): Crumb {
  return { label: texts(locale).home, href: withLocale(locale, "/") };
}

function rootCrumb(menu: MenuId, locale: Locale): Crumb {
  const root = texts(locale).roots[menu];
  return { label: root.label, href: withLocale(locale, root.path) };
}

function categoryCrumb({ group, path }: Category, locale: Locale): Crumb {
  return { label: group.label[locale], href: withLocale(locale, path) };
}

function brandCrumb(brand: Brand, locale: Locale): Crumb {
  return { label: brand.name, href: getBrandPage(brand.id) ? withLocale(locale, `/brands/${brand.id}`) : undefined };
}

function buildSwitcher(page: ContentPage, category: Category, locale: Locale): TrailSwitcher | undefined {
  if (page.kind !== "product") return undefined;
  const neighbours = getMenuPages("clinical", category.group.id);
  if (neighbours.length < 2) return undefined;

  const direction = category.group.label[locale];
  const brandNames = new Set(neighbours.map((item) => item.brand.name));
  return {
    title: [direction, ...(brandNames.size === 1 ? brandNames : [])].join(" · "),
    options: neighbours.map((item) => ({
      label: item.navLabel[locale],
      meta: item.keySpec?.[locale] ?? item.itemType?.[locale] ?? "",
      href: withLocale(locale, item.path),
      current: item.path === page.path,
    })),
    all: { label: texts(locale).allIn.replace("{name}", direction), href: withLocale(locale, category.path) },
  };
}

/**
 * Trail of a content page; `currentLabel` overrides the name of the last level
 * (the page shows its own name there). Undefined when there is no live page at the path.
 */
export function getPageTrail(path: string, locale: Locale, currentLabel?: string): Trail | undefined {
  const page = getPageByPath(path);
  if (!page) return undefined;

  const { placement } = page;
  const current: Crumb = { label: currentLabel ?? page.navLabel[locale] };
  const items: Crumb[] = [homeCrumb(locale), rootCrumb(placement.menu, locale)];

  if (placement.menu === "brands") {
    if (page.slug) items.push(brandCrumb(page.brand, locale));
    return { items, current };
  }

  // A live page makes its direction live, so the category always exists.
  const category = getCategory(placement.group)!;
  items.push(categoryCrumb(category, locale));
  return { items, current, switcher: buildSwitcher(page, category, locale) };
}

export function getCategoryTrail(category: Category, locale: Locale): Trail {
  return {
    items: [homeCrumb(locale), rootCrumb("clinical", locale)],
    current: { label: category.group.label[locale] },
  };
}

export function getRootTrail(menu: MenuId, locale: Locale): Trail {
  return { items: [homeCrumb(locale)], current: { label: texts(locale).roots[menu].label } };
}

/** Pages that live directly under Home: services, about, contacts. */
export function getStaticTrail(label: string, locale: Locale): Trail {
  return { items: [homeCrumb(locale)], current: { label } };
}

/** Same shape for a page that is not in the catalog (test fixtures): Home, Clinical directions, then the content's labels. */
export function getFallbackTrail(labels: string[], locale: Locale): Trail {
  const crumbs: Crumb[] = labels.map((label, index) => ({
    label,
    href: index === 0 ? withLocale(locale, "/") : index === 1 ? withLocale(locale, "/clinical-directions") : undefined,
  }));
  const current = crumbs.pop()!;
  return { items: crumbs, current: { label: current.label } };
}

/** The flat list for schema.org BreadcrumbList: every level, the last one without a link. */
export function trailCrumbs(trail: Trail): Crumb[] {
  return [...trail.items, { label: trail.current.label }];
}
