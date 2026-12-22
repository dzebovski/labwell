import { locales, type Locale } from "../i18n/config.ts";
import { brands, type Brand, type BrandId } from "../content/brands.ts";
import type { LocalizedText } from "../content/define.ts";
import { brandPages, clinicalPages, products } from "../content/index.ts";
import { directions, type TaxonomyGroup } from "../content/taxonomy.ts";
import { isHiddenPath } from "../content/hidden.ts";
import { withLocale } from "./locale-routing.ts";

export type { LocalizedText } from "../content/define.ts";

export type ContentKind = "product" | "clinical" | "brand";
/** "clinical" is the menu "Clinical directions": every product has its place there. */
export type MenuId = "clinical" | "brands";

export type MenuPlacement = Readonly<{
  menu: MenuId;
  group: string;
  section?: string;
  order: number;
}>;

/** A content page with everything derived from its file: URL, brand record and menu places. */
export type ContentPage = Readonly<{
  kind: ContentKind;
  /** Last URL segment; empty for brand overview pages. */
  slug: string;
  path: string;
  brand: Brand;
  navLabel: LocalizedText;
  itemType?: LocalizedText;
  keySpec?: LocalizedText;
  seoTitle: LocalizedText;
  description: LocalizedText;
  todoNote?: LocalizedText;
  sourceUrl: string;
  /** Menu only: slug of the product this page is listed under. */
  parent?: string;
  /** Menu only: second line under the name. */
  note?: LocalizedText;
  placement: MenuPlacement;
}>;

/** A direction with at least one live page: it has a page of its own. Its sections do not. */
export type Category = Readonly<{ group: TaxonomyGroup; path: string }>;

/** A block of links on a listing page; `href` links the block title to its own page. */
export type ListingBlock = { title?: string; href?: string; pages: ContentPage[] };

export type RouteTarget =
  | { type: "page"; page: ContentPage }
  | { type: "category"; category: Category };

const groups: readonly TaxonomyGroup[] = directions;

const directionsRoot = "/clinical-directions";

function getBrand(id: BrandId): Brand {
  const brand = brands.find((item) => item.id === id);
  if (!brand) throw new Error(`Unknown brand: ${id}`);
  return brand;
}

function buildPages(): ContentPage[] {
  const productRecords = products.map(({ catalog, brand, basePath = "/products", ...entry }): ContentPage => ({
    ...entry,
    kind: "product",
    path: `${basePath}/${entry.slug}`,
    brand: getBrand(brand),
    placement: { menu: "clinical", group: catalog.group, section: catalog.section, order: catalog.order ?? 0 },
  }));

  const clinicalRecords = clinicalPages.map(({ clinical, brand, ...entry }): ContentPage => ({
    ...entry,
    kind: "clinical",
    path: `${directionsRoot}/${clinical.direction}/${entry.slug}`,
    brand: getBrand(brand),
    placement: { menu: "clinical", group: clinical.direction, section: clinical.section, order: clinical.order ?? 0 },
  }));

  const brandRecords = brandPages.map(({ slug, brand, ...entry }): ContentPage => ({
    ...entry,
    kind: "brand",
    slug: slug ?? "",
    path: slug ? `/brands/${brand}/${slug}` : `/brands/${brand}`,
    brand: getBrand(brand),
    placement: { menu: "brands", group: brand, order: 0 },
  }));

  return [...productRecords, ...clinicalRecords, ...brandRecords];
}

/** Every page that has an entry, hidden ones included: for checks only. */
export const allPages: readonly ContentPage[] = buildPages();

/** The live pages: everything the site shows is built from this list (see `content/hidden.ts`). */
export const contentPages: readonly ContentPage[] = allPages.filter((page) => !isHiddenPath(page.path));

/** Returns a list of problems; an empty list means the content is consistent. */
export function findCatalogProblems(pages: readonly ContentPage[] = allPages): string[] {
  const problems: string[] = [];
  const seenPaths = new Set<string>();
  const seenTitles = new Map<string, string>();

  for (const page of pages) {
    for (const locale of locales) {
      const title = page.seoTitle[locale]?.trim() ?? "";
      if (!title) problems.push(`${page.path}: empty seoTitle (${locale})`);
      // The layout's title template appends the site name.
      if (/labwell\s*$/i.test(title)) problems.push(`${page.path}: seoTitle must not end with "Labwell" (${locale})`);
      const titleKey = `${locale}:${title.toLowerCase()}`;
      const titleOwner = seenTitles.get(titleKey);
      if (title && titleOwner) problems.push(`${page.path}: seoTitle duplicates ${titleOwner} (${locale})`);
      seenTitles.set(titleKey, page.path);
      if (!page.description[locale]?.trim()) problems.push(`${page.path}: empty description (${locale})`);
      if (page.kind === "product" && !page.itemType?.[locale]?.trim()) {
        problems.push(`${page.path}: products need an itemType (${locale})`);
      }
    }

    if (seenPaths.has(page.path)) problems.push(`Duplicate URL: ${page.path}`);
    seenPaths.add(page.path);

    if (page.slug && !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(page.slug)) {
      problems.push(`Invalid slug "${page.slug}" (${page.path})`);
    }
    if (page.kind === "brand" && page.slug === brandProductsSlug) {
      problems.push(`${page.path} clashes with the retired brand product listing`);
    }

    const { placement } = page;
    if (placement.menu === "brands") continue;
    const group = groups.find((item) => item.id === placement.group);
    if (!group) {
      problems.push(`${page.path}: unknown direction "${placement.group}"`);
    } else if (placement.section && !group.sections.some((item) => item.id === placement.section)) {
      problems.push(`${page.path}: unknown section "${placement.section}" in "${group.id}"`);
    }
    if (page.parent && !pages.some((item) => item.slug === page.parent && item.placement.group === placement.group)) {
      problems.push(`${page.path}: parent "${page.parent}" is not a page of the same direction`);
    }
  }

  for (const group of groups) {
    const path = categoryPath(group.id);
    if (seenPaths.has(path)) problems.push(`Direction URL ${path} is also used by a content page`);
  }

  return problems;
}

/** Last segment of the retired listing `/brands/{brand}/products`, which redirects to the brand page. */
export const brandProductsSlug = "products";

function categoryPath(group: string) {
  return `${directionsRoot}/${group}`;
}

const problems = findCatalogProblems();
if (problems.length > 0) {
  throw new Error(`Content catalog is inconsistent:\n- ${problems.join("\n- ")}`);
}

const pagesByPath = new Map(contentPages.map((page) => [page.path, page]));

export function getPageByPath(path: string) {
  return pagesByPath.get(path);
}

export function listPages(kind: ContentKind) {
  return contentPages.filter((page) => page.kind === kind);
}

export function getProduct(slug: string) {
  return getPageByPath(`/products/${slug}`);
}

export function getClinicalPage(direction: string, slug: string) {
  return getPageByPath(`/clinical-directions/${direction}/${slug}`);
}

export function getBrandPage(brand: string, topic?: string) {
  return getPageByPath(topic ? `/brands/${brand}/${topic}` : `/brands/${brand}`);
}

/** Live pages of a direction (or one of its sections) or of a brand, in menu order. */
export function getMenuPages(menu: MenuId, group: string, section?: string): ContentPage[] {
  if (section === undefined && menu === "clinical") return getDirectionSections(group).flatMap((item) => item.pages);
  return sectionPages(menu, group, section);
}

function sectionPages(menu: MenuId, group: string, section?: string) {
  return contentPages
    .filter(({ placement }) => placement.menu === menu && placement.group === group && placement.section === section)
    .sort((a, b) => a.placement.order - b.placement.order);
}

export type DirectionSection = {
  id: string;
  /** Absent for pages placed in the direction itself. */
  label?: LocalizedText;
  unlabelledInMenu?: true;
  pages: ContentPage[];
};

/** Sections of a direction that have live pages, in taxonomy order; pages without a section come last. */
export function getDirectionSections(groupId: string): DirectionSection[] {
  const group = groups.find((item) => item.id === groupId);
  if (!group) return [];
  return [
    ...group.sections.map((section) => ({ ...section, pages: sectionPages("clinical", groupId, section.id) })),
    { id: "other", pages: sectionPages("clinical", groupId) },
  ].filter((section) => section.pages.length > 0);
}

/** Directions with at least one live page, in menu order. */
export const categories: readonly Category[] = groups
  .filter((group) => getMenuPages("clinical", group.id).length > 0)
  .map((group) => ({ group, path: categoryPath(group.id) }));

const categoriesByPath = new Map(categories.map((category) => [category.path, category]));

export function getCategory(group: string) {
  return categoriesByPath.get(categoryPath(group));
}

/** What a site path (without locale) renders: a content page or a category listing. */
export function getRouteTarget(path: string): RouteTarget | undefined {
  const page = pagesByPath.get(path);
  if (page) return { type: "page", page };
  const category = categoriesByPath.get(path);
  return category ? { type: "category", category } : undefined;
}

/** Route params for every page or category path `prefix/{a}/{b}…` with exactly `names.length` segments. */
export function getRouteParams<Name extends string>(prefix: string, names: readonly Name[]) {
  return [...pagesByPath.keys(), ...categoriesByPath.keys()]
    .filter((path) => path.startsWith(`${prefix}/`))
    .map((path) => path.slice(prefix.length + 1).split("/"))
    .filter((segments) => segments.length === names.length)
    .map((segments) => Object.fromEntries(names.map((name, index) => [name, segments[index]])) as Record<Name, string>);
}

/** Link blocks of /clinical-directions: one per direction. */
export function getListingBlocks(locale: Locale): ListingBlock[] {
  return categories.map(({ group, path }) => ({
    title: group.label[locale],
    href: withLocale(locale, path),
    pages: getMenuPages("clinical", group.id),
  }));
}

/** Link blocks of one direction, by section: used when it has no text in `content/directions/`. */
export function getDirectionBlocks({ group }: Category, locale: Locale): ListingBlock[] {
  return getDirectionSections(group.id).map(({ label, pages }) => ({ title: label?.[locale], pages }));
}

/** Live product pages of a brand (products, groups, test menus). */
export function getBrandProducts(brandId: string) {
  return contentPages.filter((page) => page.kind === "product" && page.brand.id === brandId);
}

/** Live product pages of a brand, grouped by direction: the sections of `/brands/{brand}`. */
export function getBrandSections(brandId: string): DirectionSection[] {
  return categories
    .map(({ group }) => ({
      id: group.id,
      label: group.label,
      pages: getMenuPages("clinical", group.id).filter((page) => page.kind === "product" && page.brand.id === brandId),
    }))
    .filter((section) => section.pages.length > 0);
}
