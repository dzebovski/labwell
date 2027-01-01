import type { Locale } from "../i18n/config.ts";
import type { BrandId } from "./brands.ts";
import type { CatalogPlacement, ClinicalPlacement } from "./taxonomy.ts";

export type LocalizedText = Readonly<Record<Locale, string>>;

/**
 * An entry places a page in the site: its address, its menu and the short texts of menus, cards and search.
 * The page itself (h1, title and description for search engines, figures) is written in its uk.json and en.json.
 */
type EntryBase = {
  /** URL segment: lowercase latin letters, digits and hyphens. Never change after publishing. */
  slug: string;
  brand: BrandId;
  /** Name in menus, cards and search. The page calls itself by the last of its breadcrumbs: keep both the same. */
  navLabel: LocalizedText;
  /** Card text on /clinical-directions; its first sentence is the menu preview; the site search looks in it too. */
  description: LocalizedText;
};

export type ProductEntry = EntryBase & {
  /** What the item is ("CLIA analyzer"). */
  itemType: LocalizedText;
  /** One confirmed key figure ("up to 600 tests/h") for menus, cards and the model switcher. */
  keySpec?: LocalizedText;
  /** Where the page lives: /products/{slug} by default, /test-menus/{slug} for test menus. */
  basePath?: "/test-menus";
  /** The one place in "Clinical directions": direction and section. */
  catalog: CatalogPlacement;
  /** Menu only: slug of the product this page belongs to (reagents of an analyzer); it is listed under it. */
  parent?: string;
  /** Menu only: second line under the name, e.g. the instruments a group page presents. */
  note?: LocalizedText;
};

export type ClinicalEntry = EntryBase & {
  /** Direction; the page lives at /clinical-directions/{direction}/{slug}. */
  clinical: ClinicalPlacement;
};

/** /brands/{brand}: its name comes from content/brands.ts. */
export type BrandOverviewEntry = { brand: BrandId; slug?: undefined };

/** /brands/{brand}/{slug}: hidden drafts. They have no uk.json and en.json, so the entry holds all their texts. */
export type BrandTopicEntry = EntryBase & {
  /** Title for browsers and search engines without the site name: the layout adds "| LabWell". */
  seoTitle: LocalizedText;
};

export type BrandPageEntry = BrandOverviewEntry | BrandTopicEntry;

// Identity helpers: they only give content files type checking and autocomplete.
// Non-generic on purpose, so misspelled fields are reported as errors.
export const defineProduct = (entry: ProductEntry): ProductEntry => entry;
export const defineClinicalPage = (entry: ClinicalEntry): ClinicalEntry => entry;
export const defineBrandPage = (entry: BrandPageEntry): BrandPageEntry => entry;
