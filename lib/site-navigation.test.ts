import assert from "node:assert/strict";
import test from "node:test";

import enDictionary from "../i18n/dictionaries/en.json" with { type: "json" };
import ukDictionary from "../i18n/dictionaries/uk.json" with { type: "json" };
import { contentPages, findCatalogProblems, getRouteTarget, type ContentPage } from "./catalog.ts";
import { isRedirectedPath } from "./legacy-redirects.ts";
import { buildHeaderNavigation, type HeaderNavigationItem, type NavigationPage } from "./site-navigation.ts";

const uk = buildHeaderNavigation("uk", ukDictionary.navigation, {
  photoFor: (page) => (page.slug === "maglumi-x8" ? "/products/maglumi-x8/main.webp" : undefined),
});
const en = buildHeaderNavigation("en", enDictionary.navigation);

function directionsOf(nav: HeaderNavigationItem[]) {
  const item = nav.find((entry) => entry.type === "mega" && entry.panel === "directions");
  assert.ok(item?.type === "mega" && item.panel === "directions");
  return item.directions;
}

function brandsOf(nav: HeaderNavigationItem[]) {
  const item = nav.find((entry) => entry.type === "mega" && entry.panel === "brands");
  assert.ok(item?.type === "mega" && item.panel === "brands");
  return item.brands;
}

const withChildren = (page: NavigationPage): NavigationPage[] => [page, ...page.children];
const pagesOf = (nav: HeaderNavigationItem[]) =>
  directionsOf(nav).flatMap((direction) => direction.sections.flatMap((section) => section.pages.flatMap(withChildren)));

test("the header has five directions, the brands and three plain links", () => {
  assert.deepEqual(uk.map((item) => item.id), ["clinical-directions", "brands", "services", "about", "contacts"]);
  assert.deepEqual(directionsOf(uk).map((direction) => direction.label), [
    "Імуноаналіз", "Біохімія", "Діабет", "Імуногематологія", "Контроль якості",
  ]);
});

test("sections carry a label, except where the menu lists the pages without one", () => {
  const [immunoassay, , diabetes] = directionsOf(uk);
  assert.deepEqual(immunoassay.sections.map((section) => section.label), ["Обладнання", "Меню тестів"]);
  assert.ok(diabetes.sections.length > 0 && diabetes.sections.every((section) => section.label === undefined));
});

test("a page carries its type, key figure, note, brand and photo", () => {
  const pages = pagesOf(uk);
  const x8 = pages.find((page) => page.id === "/products/maglumi-x8")!;
  assert.deepEqual(
    { label: x8.label, href: x8.href, itemType: x8.itemType, keySpec: x8.keySpec, photo: x8.photo, brand: x8.brand.name },
    {
      label: "MAGLUMI X8",
      href: "/uk/products/maglumi-x8",
      itemType: "CLIA-аналізатор",
      keySpec: "до 600 тестів/год",
      photo: "/products/maglumi-x8/main.webp",
      brand: "Snibe",
    },
  );
  assert.equal(pages.find((page) => page.id === "/products/id-card-equipment")?.note, "Saxo ID-Reader II, IH-Reader 24, ID-Centrifuge L, ID-Incubator L");
  assert.ok(pages.every((page) => page.description.length > 0));
  assert.equal(directionsOf(uk)[0].photo, "/products/maglumi-x8/main.webp");
});

test("reagents are listed under their analyzer", () => {
  const diabetes = directionsOf(uk).find((direction) => direction.id === "diabetes")!;
  const section = diabetes.sections.find((item) => item.id === "d-100")!;
  assert.deepEqual(section.pages.map((page) => page.label), ["D-100"]);
  assert.deepEqual(section.pages[0].children.map((page) => page.label), ["Реагенти до D-100"]);
});

test("the menu holds every live product once, in both languages, and nothing hidden", () => {
  const live = contentPages.filter((page) => page.kind === "product").map((page) => page.path).sort();
  for (const nav of [uk, en]) assert.deepEqual(pagesOf(nav).map((page) => page.id).sort(), live);
});

test("every link of the header is a live address", () => {
  const listings = new Set(["/clinical-directions", "/brands", "/services", "/about", "/contacts"]);
  for (const [locale, nav] of [["uk", uk], ["en", en]] as const) {
    const hrefs = [
      ...nav.map((item) => item.href),
      ...directionsOf(nav).map((direction) => direction.href),
      ...pagesOf(nav).map((page) => page.href),
      ...brandsOf(nav).flatMap((brand) => [brand.href, brand.allHref, ...brand.directions.map((direction) => direction.href)]),
    ];
    for (const href of hrefs) {
      assert.ok(href.startsWith(`/${locale}/`), href);
      const path = href.slice(locale.length + 1);
      assert.equal(isRedirectedPath(path), false, href);
      assert.ok(listings.has(path) || getRouteTarget(path), href);
    }
  }
});

test("the brands panel names the products of the brand by direction", () => {
  const [bioRad, snibe] = brandsOf(uk);
  assert.deepEqual([bioRad.name, snibe.name], ["Bio-Rad", "Snibe"]);
  assert.deepEqual(snibe.directions.map(({ label, summary }) => [label, summary]), [
    ["Імуноаналіз", "MAGLUMI X3, X6, X8"],
    ["Біохімія", "Biossays 240 Plus, C8"],
  ]);
  assert.deepEqual(bioRad.directions.map(({ id }) => id), ["diabetes", "immunohematology", "quality-control"]);
  assert.equal(snibe.href, "/uk/brands/snibe");
  assert.equal(snibe.allHref, "/uk/brands/snibe");
  assert.equal(snibe.allLabel, "Усі продукти Snibe");
  assert.ok(snibe.logo && bioRad.logo);
});

test("a brand page cannot take the address of the product listing", () => {
  const [page] = contentPages.filter((item) => item.kind === "brand");
  const clash: ContentPage = { ...page, slug: "products", path: `/brands/${page.brand.id}/products` };
  assert.ok(findCatalogProblems([clash]).some((item) => item.includes("clashes with the retired brand product listing")));
});
