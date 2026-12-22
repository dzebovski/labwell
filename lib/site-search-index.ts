/**
 * Builds the index of the site search from the live catalog: products, groups and test menus, every
 * test of both menus, directions, brands and static pages. The catalog functions used here list live
 * pages only, so hidden pages (`content/hidden.ts`) never get into the index.
 */
import type { Locale } from "../i18n/config.ts";
import { brands } from "../content/brands.ts";
import { categories, getBrandPage, getDirectionSections, type ContentPage } from "./catalog.ts";
import { withLocale } from "./locale-routing.ts";
import { hasTestMenuContent, loadTestMenu, loadTests } from "./site-content/load.ts";
import type { SearchIndex, SearchItem } from "./site-search.ts";

/** The part of the dictionary that names the sections. */
export type SearchIndexLabels = {
  navigation: { services: string; about: string; contacts: string };
  siteSearch: { kinds: { direction: string; brand: string; page: string } };
};

export type SearchIndexOptions = {
  /** Preview photo of a page (public path); rows have no photo without it. */
  photoFor?: (page: ContentPage) => string | undefined;
};

const testMenuPrefix = "/test-menus/";

function testMenuSlug(page: ContentPage): string | undefined {
  return page.path.startsWith(testMenuPrefix) && hasTestMenuContent(page.slug) ? page.slug : undefined;
}

/** "278 parameters": the main figure of a test menu. */
function menuFigure(slug: string, locale: Locale): string | undefined {
  const hero = loadTestMenu(slug, locale).C1_hero;
  const figure = hero.show ? hero.stats[0] : undefined;
  return figure && `${figure.value} ${figure.label}`;
}

export function buildSearchIndex(
  locale: Locale,
  labels: SearchIndexLabels,
  { photoFor }: SearchIndexOptions = {},
): SearchIndex {
  const { kinds } = labels.siteSearch;
  // In menu order: direction, section, position.
  const products = categories.flatMap(({ group }) =>
    getDirectionSections(group.id).flatMap((section) =>
      section.pages.filter((page) => page.kind === "product").map((page) => ({ page, group, section })),
    ),
  );

  const productItems = products.map(({ page, group, section }): SearchItem => {
    const menu = testMenuSlug(page);
    const fact = page.keySpec?.[locale] ?? (menu ? menuFigure(menu, locale) : undefined);
    const image = photoFor?.(page);
    // Names and types are searched in both languages: "analyzer" works on the Ukrainian site too.
    const keywords = [page.navLabel, page.itemType, page.note, section.label]
      .flatMap((text) => (text ? [text.uk, text.en] : []))
      .concat(page.description[locale]);
    return {
      kind: "product",
      name: page.navLabel[locale],
      sub: `${group.label[locale]} · ${page.brand.name}`,
      href: withLocale(locale, page.path),
      ...(fact ? { fact } : {}),
      ...(image ? { image } : {}),
      keywords: [...new Set(keywords)].join(" "),
    };
  });

  const directions = categories.map(({ group, path }): SearchItem => ({
    kind: "section",
    name: group.label[locale],
    sub: kinds.direction,
    href: withLocale(locale, path),
    keywords: `${group.label.uk} ${group.label.en}`,
    quick: true,
  }));

  const brandItems = brands
    .map((brand) => ({ name: brand.name, page: getBrandPage(brand.id) }))
    .flatMap(({ name, page }): SearchItem[] =>
      page
        ? [{ kind: "section", name, sub: kinds.brand, href: withLocale(locale, page.path), quick: true }]
        : [],
    );

  const staticItems = (["services", "about", "contacts"] as const).map((id): SearchItem => ({
    kind: "section",
    name: labels.navigation[id],
    sub: kinds.page,
    href: withLocale(locale, `/${id}`),
  }));

  const menus = products.flatMap(({ page }): SearchIndex["menus"] => {
    const slug = testMenuSlug(page);
    if (!slug) return [];

    // A test that belongs to several categories is one result that names all of them.
    const { groups } = loadTests(slug);
    const tests = new Map<string, [string, string, ...number[]]>();
    groups.forEach((group, index) => {
      for (const test of group.tests) {
        const known = tests.get(test.id);
        if (known) known.push(index);
        else tests.set(test.id, [test.id, test.name, index]);
      }
    });
    return [
      {
        name: page.navLabel[locale],
        href: withLocale(locale, page.path),
        groups: groups.map((group) => group.name[locale]),
        tests: [...tests.values()],
      },
    ];
  });

  return { items: [...productItems, ...directions, ...brandItems, ...staticItems], menus };
}
