import assert from "node:assert/strict";
import test, { describe } from "node:test";

import { getBrandPage, getCategory, getMenuPages, type ContentPage } from "../catalog.ts";
import {
  buildBrandPage,
  buildDirectionPage,
  buildPageCards,
  gridColumns,
  splitKeySpec,
  type DirectionLabels,
  type DirectionSources,
  type PageDetails,
} from "./direction-model.ts";
import { buildDirectionJsonLd } from "./jsonld-directions.ts";
import { loadBrandPage, loadDirection, loadHome, loadShared } from "./load.ts";

const labels: DirectionLabels = {
  modelsInSeries: { one: "{n} модель у серії", few: "{n} моделі в серії", many: "{n} моделей у серії", other: "{n} моделі в серії" },
};

const facts = (n: number) => Array.from({ length: n }, (_, index) => ({ value: `v${index + 1}`, label: `l${index + 1}` }));

/** Details by slug; a slug that is not listed has no content file. */
function sources(details: Record<string, PageDetails>, photos: string[] = []): DirectionSources {
  return {
    details: (page) => details[page.slug],
    photo: (page) => (photos.includes(page.slug) ? `/products/${page.slug}/main.webp` : undefined),
  };
}

const product = (n = 5): PageDetails => ({ kind: "product", keyFacts: facts(n) });

describe("page cards", () => {
  const clia = getMenuPages("clinical", "immunoassay");
  const analyzers = getMenuPages("clinical", "immunoassay", "equipment");
  const series: ContentPage = { ...analyzers[0], path: "/products/series", slug: "series" };
  const menu: PageDetails = { kind: "test-menu", keyFacts: [], stat: { value: "278", label: "параметрів" } };
  const cliaSources = sources(
    {
      "maglumi-x3": product(),
      "maglumi-x6": product(),
      "maglumi-x8": product(),
      series: { kind: "group", keyFacts: [], modelCount: 4 },
      "snibe-clia-test-menu": menu,
    },
    ["maglumi-x3", "maglumi-x6", "maglumi-x8"],
  );

  test("products are tiles, a series is a wide card, a test menu is a banner", () => {
    const cards = buildPageCards([...clia, series], "uk", cliaSources, labels);
    assert.deepEqual(cards.tiles.map((card) => card.title), ["MAGLUMI X3", "MAGLUMI X6", "MAGLUMI X8"]);
    assert.deepEqual(cards.wide.map((card) => card.path), ["/products/series"]);
    assert.deepEqual(cards.wide[0].facts, [{ value: "4", label: "моделі в серії" }, { value: "до 200", label: "тестів/год" }]);
    assert.deepEqual(cards.banners.map((banner) => [banner.kind, banner.path, banner.stat?.value]), [
      ["test-menu", "/test-menus/snibe-clia-test-menu", "278"],
    ]);
    assert.equal(cards.media, true);
    assert.deepEqual(cards.tiles[0].facts, facts(3));
    assert.equal(cards.tiles[0].photo, "/products/maglumi-x3/main.webp");
  });

  test("without photos there is no photo zone and two facts", () => {
    const cards = buildPageCards(analyzers, "uk", sources({ "maglumi-x3": product(), "maglumi-x6": product() }), labels);
    assert.equal(cards.media, false);
    assert.deepEqual(cards.tiles.map((card) => card.facts.length), [2, 2, 0]);
    assert.ok(cards.tiles.every((card) => card.type.length > 0));
  });

  test("facts with an editorial placeholder are not shown", () => {
    const details: PageDetails = { kind: "product", keyFacts: [{ value: "[ФАКТ]", label: "x" }, { value: "50", label: "позицій" }] };
    const cards = buildPageCards(analyzers, "uk", sources({ "maglumi-x3": details }), labels);
    assert.deepEqual(cards.tiles[0].facts, [{ value: "50", label: "позицій" }]);
  });

  test("the only page of a section is one wide card", () => {
    const cards = buildPageCards(analyzers.slice(0, 1), "uk", cliaSources, labels);
    assert.equal(cards.tiles.length, 0);
    assert.equal(cards.wide.length, 1);
    assert.equal(cards.wide[0].facts.length, 3);
  });

  test("grid columns: one or two tiles fill the row, five and six keep three columns", () => {
    assert.deepEqual([1, 2, 3, 4, 5, 6, 7, 8].map(gridColumns), [1, 2, 3, 4, 3, 3, 4, 4]);
  });
});

describe("key figure of a series", () => {
  test("splits the number from the unit", () => {
    assert.deepEqual(splitKeySpec("до 180 тестів/год"), { value: "до 180", label: "тестів/год" });
    assert.deepEqual(splitKeySpec("до 1 000 тестів/год"), { value: "до 1 000", label: "тестів/год" });
    assert.deepEqual(splitKeySpec("up to 180 tests/h"), { value: "up to 180", label: "tests/h" });
  });

  test("a text without a unit stays one value", () => {
    assert.deepEqual(splitKeySpec("RFID"), { value: "RFID" });
    assert.deepEqual(splitKeySpec("180"), { value: "180" });
  });
});

describe("the whole page", () => {
  const shared = loadShared("uk");
  const page = buildDirectionPage({
    category: getCategory("immunoassay")!,
    locale: "uk",
    content: loadDirection("immunoassay", "uk"),
    shared,
    contactText: loadHome("uk").contact.text,
    labels: { ...labels, contactH2: "Отримати консультацію", faqH2: "Питання й відповіді", askPrefill: "Цікавить {name}. " },
    sources: sources({ "snibe-clia-test-menu": { kind: "test-menu", keyFacts: [] } }),
  });

  test("cards are grouped by section under the texts of content/directions", () => {
    assert.equal(page.h1, loadDirection("immunoassay", "uk").h1);
    assert.deepEqual(page.trail.items.map((crumb) => crumb.label), ["Головна", "Клінічні напрямки"]);
    assert.equal(page.trail.current.label, "Імуноаналіз");
    assert.deepEqual(page.sections.map((section) => [section.title, section.tiles.length, section.wide.length, section.banners.length]), [
      ["Обладнання", 3, 0, 0],
      ["Меню тестів", 0, 0, 1],
    ]);
    assert.deepEqual(page.brands.map((brand) => brand.name), ["Snibe"]);
    assert.equal(page.labwell.items.length, shared.labwell.items.length);
    assert.equal(page.contact.messagePrefill, "Цікавить Імуноаналіз. ");
    assert.equal(page.faq, undefined);
  });

  test("structured data: a collection with the list of its cards, and breadcrumbs", () => {
    const [script] = buildDirectionJsonLd({ page, locale: "uk", siteUrl: "https://example.test" });
    const data = script["@graph"] as Array<Record<string, unknown>>;
    assert.deepEqual(data.map((item) => item["@type"]), ["CollectionPage", "BreadcrumbList"]);
    const collection = data[0] as unknown as { url: string; mainEntity: { itemListElement: Array<{ name: string; url: string }> } };
    assert.equal(collection.url, "https://example.test/uk/clinical-directions/immunoassay");
    assert.deepEqual(collection.mainEntity.itemListElement.map((item) => item.name), [
      "MAGLUMI X3", "MAGLUMI X6", "MAGLUMI X8", "Меню CLIA-тестів MAGLUMI",
    ]);
  });

  test("a brand page has one section per direction and the logo of the brand", () => {
    const brand = buildBrandPage({
      page: getBrandPage("bio-rad")!,
      locale: "en",
      content: loadBrandPage("bio-rad", "en"),
      shared: loadShared("en"),
      contactText: loadHome("en").contact.text,
      labels: { ...labels, contactH2: "Contact", faqH2: "FAQ", askPrefill: "Interested in {name}. " },
      sources: sources({}),
    });
    assert.equal(brand.canonicalPath, "/brands/bio-rad");
    assert.deepEqual(brand.sections.map((section) => section.title), ["Diabetes", "Immunohematology", "Quality control"]);
    assert.deepEqual(brand.brands.map(({ name }) => name), ["Bio-Rad"]);
    assert.deepEqual(brand.breadcrumbs.map((crumb) => crumb.label), ["Home", "Brands", "Bio-Rad"]);
    assert.equal(brand.contact.messagePrefill, "Interested in Bio-Rad. ");
  });
});
