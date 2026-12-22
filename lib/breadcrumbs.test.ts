import assert from "node:assert/strict";
import test from "node:test";

import {
  getCategoryTrail,
  getFallbackTrail,
  getPageTrail,
  getRootTrail,
  getStaticTrail,
  trailCrumbs,
} from "./breadcrumbs.ts";
import { contentPages, getCategory } from "./catalog.ts";
import { breadcrumbListLd } from "./site-content/jsonld.ts";

const flat = (path: string, locale: "uk" | "en" = "uk") => {
  const trail = getPageTrail(path, locale);
  assert.ok(trail, path);
  return trailCrumbs(trail).map((crumb) => [crumb.label, crumb.href ?? null]);
};

test("a product is shown under its direction: Home → Clinical directions → direction → page", () => {
  assert.deepEqual(flat("/products/maglumi-x8"), [
    ["Головна", "/uk"],
    ["Клінічні напрямки", "/uk/clinical-directions"],
    ["Імуноаналіз", "/uk/clinical-directions/immunoassay"],
    ["MAGLUMI X8", null],
  ]);
  assert.deepEqual(flat("/test-menus/snibe-clia-test-menu", "en"), [
    ["Home", "/en"],
    ["Clinical directions", "/en/clinical-directions"],
    ["Immunoassay", "/en/clinical-directions/immunoassay"],
    ["MAGLUMI CLIA test menu", null],
  ]);
  assert.equal(getPageTrail("/products/maglumi-x10", "uk"), undefined, "hidden");
});

test("Home comes first, ancestors are links and the last level is not", () => {
  for (const page of contentPages) {
    for (const locale of ["uk", "en"] as const) {
      const trail = getPageTrail(page.path, locale)!;
      assert.equal(trail.items[0].href, `/${locale}`, page.path);
      assert.ok(trail.items.slice(0, 2).every((crumb) => crumb.href), page.path);
      assert.equal("href" in trail.current, false, page.path);
      assert.equal(trailCrumbs(trail).at(-1)?.href, undefined, page.path);
    }
  }
});

test("brand pages keep their own root", () => {
  assert.deepEqual(flat("/brands/snibe"), [["Головна", "/uk"], ["Бренди", "/uk/brands"], ["Snibe", null]]);
});

test("the switcher lists the live pages of the same direction, without a count", () => {
  const x8 = getPageTrail("/products/maglumi-x8", "uk")!.switcher!;
  assert.equal(x8.title, "Імуноаналіз · Snibe");
  assert.deepEqual(x8.options.map((option) => option.label), ["MAGLUMI X3", "MAGLUMI X6", "MAGLUMI X8", "Меню CLIA-тестів MAGLUMI"]);
  assert.deepEqual(x8.options.filter((option) => option.current), [
    { label: "MAGLUMI X8", meta: "до 600 тестів/год", href: "/uk/products/maglumi-x8", current: true },
  ]);
  assert.deepEqual(x8.all, { label: "Усе в розділі «Імуноаналіз»", href: "/uk/clinical-directions/immunoassay" });
  assert.equal(getPageTrail("/brands/snibe", "uk")!.switcher, undefined);
});

test("categories, roots and static pages", () => {
  const direction = getCategoryTrail(getCategory("diabetes")!, "uk");
  assert.deepEqual(trailCrumbs(direction).map((crumb) => crumb.label), ["Головна", "Клінічні напрямки", "Діабет"]);
  assert.deepEqual(trailCrumbs(getRootTrail("brands", "en")), [{ label: "Home", href: "/en" }, { label: "Brands" }]);
  assert.deepEqual(trailCrumbs(getStaticTrail("Контакти", "uk")), [{ label: "Головна", href: "/uk" }, { label: "Контакти" }]);
});

test("a page outside the catalog falls back to the labels of the content", () => {
  const trail = getFallbackTrail(["Головна", "Продукція", "Реагенти", "Demo"], "uk");
  assert.deepEqual(trailCrumbs(trail), [
    { label: "Головна", href: "/uk" },
    { label: "Продукція", href: "/uk/clinical-directions" },
    { label: "Реагенти", href: undefined },
    { label: "Demo" },
  ]);
});

test("BreadcrumbList is built from the visible trail", () => {
  const trail = getPageTrail("/products/maglumi-x8", "uk")!;
  const ld = breadcrumbListLd(trailCrumbs(trail), "https://example.com/uk/products/maglumi-x8", "https://example.com");
  const items = ld.itemListElement as Array<{ name: string; item: string; position: number }>;
  assert.deepEqual(items.map((item) => item.name), trailCrumbs(trail).map((crumb) => crumb.label));
  assert.equal(items.at(-1)?.item, "https://example.com/uk/products/maglumi-x8");
  assert.equal(items[0].item, "https://example.com/uk");
  assert.deepEqual(items.map((item) => item.position), [1, 2, 3, 4]);
});
