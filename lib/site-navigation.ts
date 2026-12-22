import type { Locale } from "../i18n/config.ts";
import { brands, type Brand, type BrandLogo } from "../content/brands.ts";
import {
  categories,
  getBrandProducts,
  getDirectionSections,
  type Category,
  type ContentPage,
} from "./catalog.ts";
import { withLocale } from "./locale-routing.ts";

/** Texts by plural category (`Intl.PluralRules`); `{n}` is replaced with the number. */
export type PluralForms = Partial<Record<Intl.LDMLPluralRule, string>> & { other: string };

export type NavigationLabels = {
  clinicalDirections: string;
  brands: string;
  about: string;
  services: string;
  contacts: string;
  /** "All {brand} products". */
  allBrandProducts: string;
};

export type NavigationBrand = { id: string; name: string; logo?: BrandLogo };

/** A page in the menu. */
export type NavigationPage = {
  id: string;
  label: string;
  href: string;
  brand: NavigationBrand;
  /** What the item is ("CLIA analyzer"); empty when the content has no type. */
  itemType: string;
  /** One key figure: "up to 600 tests/h". */
  keySpec?: string;
  /** Second line under the name: the instruments a group page presents. */
  note?: string;
  /** One sentence for the preview. */
  description: string;
  /** Preview photo (public path); absent until the content has one. */
  photo?: string;
  /** Pages listed under this one (reagents of an analyzer); usually empty. */
  children: NavigationPage[];
};

export type NavigationSection = {
  id: string;
  /** Heading over the pages; absent when the menu lists them without one (D-10, D-100). */
  label?: string;
  pages: NavigationPage[];
};

export type NavigationDirection = {
  id: string;
  label: string;
  href: string;
  /** Brands of its pages, in order of appearance. */
  brands: NavigationBrand[];
  sections: NavigationSection[];
  /** Product names in one line: "MAGLUMI X3, X6, X8". */
  summary: string;
  /** Photo of its first page that has one. */
  photo?: string;
};

export type NavigationBrandPanel = NavigationBrand & {
  /** The brand page. */
  href: string;
  /** All products of the brand: the brand page lists them. */
  allHref: string;
  allLabel: string;
  /** Directions the brand has products in; `summary` names the products of this brand only. */
  directions: { id: string; label: string; href: string; summary: string }[];
};

export type HeaderNavigationItem =
  | { type: "link"; id: string; label: string; href: string }
  | { type: "mega"; panel: "directions"; id: string; label: string; href: string; directions: NavigationDirection[] }
  | { type: "mega"; panel: "brands"; id: string; label: string; href: string; brands: NavigationBrandPanel[] };

export type NavigationOptions = {
  /** Preview photo of a page; pages have no photo without it. */
  photoFor?: (page: ContentPage) => string | undefined;
};

function toBrand({ id, name, logo }: Brand): NavigationBrand {
  return { id, name, logo };
}

function toPage(page: ContentPage, locale: Locale, options: NavigationOptions): NavigationPage {
  return {
    id: page.path,
    label: page.navLabel[locale],
    href: withLocale(locale, page.path),
    brand: toBrand(page.brand),
    itemType: page.itemType?.[locale] ?? "",
    keySpec: page.keySpec?.[locale],
    note: page.note?.[locale],
    description: page.description[locale],
    photo: options.photoFor?.(page),
    children: [],
  };
}

/** Pages of a section, with the pages that name a live `parent` in it moved under that page. */
function nestPages(pages: readonly ContentPage[], locale: Locale, options: NavigationOptions): NavigationPage[] {
  const slugs = new Set(pages.map((page) => page.slug));
  const isChild = (page: ContentPage) => page.parent !== undefined && slugs.has(page.parent);
  return pages
    .filter((page) => !isChild(page))
    .map((page) => ({
      ...toPage(page, locale, options),
      children: pages.filter((item) => item.parent === page.slug).map((item) => toPage(item, locale, options)),
    }));
}

/**
 * Product names in one line. Only proper names, which are the same in both languages, are listed: descriptive
 * ones ("Controls for biochemistry") are too long for it, unless their note names the models. A first word that repeats is written once.
 */
function summarize(pages: readonly ContentPage[]): string {
  let family = "";
  return pages
    .flatMap((page) => [page.navLabel, page.note].find((text) => text && text.uk === text.en)?.en ?? [])
    .map((name) => {
      const [first, ...rest] = name.split(" ");
      if (rest.length > 0 && first === family) return rest.join(" ");
      family = first;
      return name;
    })
    .join(", ");
}

function categoryPages({ group }: Category) {
  return getDirectionSections(group.id).flatMap((section) => section.pages);
}

function buildDirections(locale: Locale, options: NavigationOptions): NavigationDirection[] {
  return categories.map((category): NavigationDirection => {
    const { group, path } = category;
    const pages = categoryPages(category);
    return {
      id: group.id,
      label: group.label[locale],
      href: withLocale(locale, path),
      brands: [...new Map(pages.map((page) => [page.brand.id, toBrand(page.brand)])).values()],
      sections: getDirectionSections(group.id).map((section) => ({
        id: section.id,
        label: section.unlabelledInMenu ? undefined : section.label?.[locale],
        pages: nestPages(section.pages, locale, options),
      })),
      summary: summarize(pages),
      photo: pages.map((page) => options.photoFor?.(page)).find(Boolean),
    };
  });
}

function buildBrands(locale: Locale, labels: NavigationLabels): NavigationBrandPanel[] {
  return brands
    .filter((brand) => getBrandProducts(brand.id).length > 0)
    .map((brand): NavigationBrandPanel => {
      const href = withLocale(locale, `/brands/${brand.id}`);
      return {
        ...toBrand(brand),
        href,
        allHref: href,
        allLabel: labels.allBrandProducts.replace("{brand}", brand.name),
        directions: categories.flatMap((category) => {
          const pages = categoryPages(category).filter((page) => page.kind === "product" && page.brand.id === brand.id);
          if (pages.length === 0) return [];
          const { group, path } = category;
          return [{ id: group.id, label: group.label[locale], href: withLocale(locale, path), summary: summarize(pages) }];
        }),
      };
    });
}

export function buildHeaderNavigation(
  locale: Locale,
  labels: NavigationLabels,
  options: NavigationOptions = {},
): HeaderNavigationItem[] {
  return [
    {
      type: "mega",
      id: "clinical-directions",
      panel: "directions",
      label: labels.clinicalDirections,
      href: withLocale(locale, "/clinical-directions"),
      directions: buildDirections(locale, options),
    },
    {
      type: "mega",
      id: "brands",
      panel: "brands",
      label: labels.brands,
      href: withLocale(locale, "/brands"),
      brands: buildBrands(locale, labels),
    },
    { type: "link", id: "services", label: labels.services, href: withLocale(locale, "/services") },
    { type: "link", id: "about", label: labels.about, href: withLocale(locale, "/about") },
    { type: "link", id: "contacts", label: labels.contacts, href: withLocale(locale, "/contacts") },
  ];
}
