/** Turns a validated test menu (template C1) into what the page renders. Pure function, no I/O. */
import { trailCrumbs, type Trail } from "../breadcrumbs.ts";
import type { SiteLocale } from "./links.ts";
import {
  buildTrail,
  buildContact,
  buildFaq,
  buildLabwell,
  link,
  splitH1,
  type LinkModel,
  type MenuGroup,
  type ProductPageModel,
} from "./model.ts";
import { hasPlaceholder } from "./placeholders.ts";
import type { SharedContent } from "./schema.ts";
import type { TestMenuContent, TestsContent } from "./schema-pages.ts";

export type TestMenuPageModel = {
  slug: string;
  brand: string;
  name: string;
  canonicalPath: string;
  seo: TestMenuContent["seo"];
  breadcrumbs: Array<{ label: string; href?: string }>;
  trail: Trail;
  hero: {
    brand: string;
    eyebrow: string;
    h1: string;
    h1Accent?: string;
    h1Rest: string;
    lead: string;
    stats: Array<{ value: string; label: string }>;
  };
  /** Groups and test names (all of them are in the server HTML). */
  groups: MenuGroup[];
  analyzers?: { eyebrow: string; title: string; links: LinkModel[] };
  faq?: ProductPageModel["faq"];
  labwell?: ProductPageModel["labwell"];
  contact?: ProductPageModel["contact"];
};

export function buildTestMenuPage(input: {
  menu: TestMenuContent;
  tests: TestsContent;
  shared: SharedContent;
  locale: SiteLocale;
}): TestMenuPageModel {
  const { menu, tests, shared, locale } = input;
  const hero = menu.C1_hero;
  if (!hero.show) throw new Error(`C1_hero of "${menu.slug}" must be shown: it holds the page title`);
  const name = hero.breadcrumbs[hero.breadcrumbs.length - 1];
  const h1 = splitH1(hero.h1, name);
  const trail = buildTrail(hero.breadcrumbs, locale, menu.url);

  const groups: MenuGroup[] = tests.groups.map((group) => ({
    id: group.id,
    name: group.name[locale],
    tests: group.tests,
  }));

  const analyzers = menu.C1_analyzers;
  const analyzerLinks = analyzers.show
    ? analyzers.links.map((item) => link(item, locale)).filter((item): item is LinkModel => Boolean(item))
    : [];

  return {
    slug: menu.slug,
    brand: menu.brand,
    name,
    canonicalPath: menu.url,
    seo: menu.seo,
    breadcrumbs: trailCrumbs(trail),
    trail,
    hero: {
      brand: hero.brand,
      eyebrow: hero.eyebrow,
      h1: hero.h1,
      h1Accent: h1.accent,
      h1Rest: h1.rest,
      lead: hero.lead,
      stats: hero.stats.filter((stat) => !hasPlaceholder(stat.value + stat.label)),
    },
    groups,
    // C1.4 stays out of the page until `show` is true and at least one link resolves.
    analyzers:
      analyzers.show && analyzerLinks.length
        ? { eyebrow: analyzers.eyebrow, title: analyzers.title, links: analyzerLinks }
        : undefined,
    faq: buildFaq(menu.T10_faq, menu.T12_contact.show, shared, locale),
    labwell: buildLabwell(menu.T11_labwell, shared, locale),
    contact: buildContact(menu.T12_contact, shared),
  };
}
