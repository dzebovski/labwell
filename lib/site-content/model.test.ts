import assert from "node:assert/strict";
import test from "node:test";

import { product, shared } from "./fixtures.ts";
import { buildJsonLd, serializeJsonLd } from "./jsonld.ts";
import { resolveHref } from "./links.ts";
import { buildProductPage, previewTestGroups } from "./model.ts";
import { hasPlaceholder, linkedText } from "./placeholders.ts";

function build(overrides: Parameters<typeof product>[0] = {}, sharedOverrides = {}) {
  return buildProductPage({
    product: product(overrides),
    shared: shared(sharedOverrides),
    locale: "uk",
  });
}

test("blocks with show:false are not in the model", () => {
  const page = build();

  assert.equal(page.specs, undefined);
  assert.equal(page.benefits, undefined);
  assert.equal(page.items, undefined);
  assert.equal(page.faq, undefined);
  assert.ok(page.about);
  assert.ok(page.labwell);
});

test("placeholders in brackets never reach the model", () => {
  const page = build();

  assert.equal(page.contact?.phone, undefined);
  assert.equal(page.contact?.email, undefined);
  assert.equal(page.contact?.consent, undefined);

  const filled = build({}, { phone: "+380 44 000 00 00", email: "info@example.com", form: shared().contact.form });
  assert.equal(filled.contact?.phone, "+380 44 000 00 00");
  assert.equal(filled.contact?.email, "info@example.com");
});

test("rows with placeholders are dropped, the pack-size column goes when no size is known", () => {
  const page = build({
    T6_items: {
      show: true,
      h2: "Позиції",
      columns: ["Кат. №", "Назва", "Фасування"],
      rows: [
        { catalogNumber: "001", name: "One", packSize: "[ФАСУВАННЯ]" },
        { catalogNumber: "002", name: "Two [УТОЧНИТИ]" },
        { catalogNumber: "003", name: "Three" },
      ],
    },
  });

  assert.equal(page.items?.layout, "list");
  assert.deepEqual(page.items?.columns, ["Кат. №", "Назва"]);
  assert.deepEqual(
    page.items?.rows.map((row) => row.name),
    ["One", "Three"],
  );
});

test("rows with several catalog numbers become a matrix", () => {
  const page = build({
    T6_items: {
      show: true,
      h2: "Склад",
      columns: ["Контроль", "Рівень 1", "Рівень 2"],
      rows: [{ name: "Control", nameUk: "контроль", catalogNumbers: ["1", "2"] }],
    },
  });

  assert.equal(page.items?.layout, "matrix");
});

test("a CTA that points at a hidden block is dropped", () => {
  const page = build();
  assert.equal(page.hero.secondaryCta, undefined, "#specs has no table on this page");
  assert.equal(page.hero.primaryCta?.href, "#contact");

  const noContact = build({ T12_contact: { show: false } });
  assert.equal(noContact.hero.primaryCta, undefined);
});

test("pages from content/ are linked directly; unknown pages lose the link", () => {
  // Pages of templates C1, C2 and G exist in content/: no mapping, anchors are kept.
  assert.equal(resolveHref("/test-menus/snibe-clia-test-menu", "uk"), "/uk/test-menus/snibe-clia-test-menu");
  assert.equal(resolveHref("/products/id-card-equipment", "en"), "/en/products/id-card-equipment");
  assert.equal(resolveHref("/products/immunohematology-reagents#gel-testing", "uk"), "/uk/products/immunohematology-reagents#gel-testing");
  assert.equal(
    resolveHref("/test-menus/snibe-biochemistry-test-menu", "uk"),
    "/uk/test-menus/snibe-biochemistry-test-menu",
  );
  // Hidden pages are never linked; retired listings lead to their direction.
  assert.equal(resolveHref("/products/satlars#satlars-t8", "en"), null);
  assert.equal(resolveHref("/products/equipment/clia", "en"), "/en/clinical-directions/immunoassay");
  assert.equal(resolveHref("/products", "uk"), "/uk/clinical-directions");
  assert.equal(resolveHref("/services", "en"), "/en/services");
  assert.equal(resolveHref("/products/maglumi-x3", "uk"), "/uk/products/maglumi-x3");
  // An old address with a redirect is not a page: no link.
  assert.equal(resolveHref("/products/satlars-t8", "uk"), null);
  assert.equal(resolveHref("/products/not-built-yet", "uk"), null);
  assert.equal(resolveHref("/test-menus/unknown", "uk"), null);
  assert.equal(resolveHref("#contact", "uk"), "#contact");
  assert.equal(resolveHref("https://example.com/a.pdf", "uk"), "https://example.com/a.pdf");
});

test("related cards to hidden pages are dropped, cards without a page are kept as plain text", () => {
  const page = build({
    T8_related: {
      show: true,
      h2: "Інші",
      cards: [
        { eyebrow: "Snibe", title: "Exists", href: "/products/maglumi-x3" },
        { eyebrow: "Snibe", title: "Hidden", href: "/products/maglumi-x10" },
        { eyebrow: "Snibe", title: "Not built", href: "/products/not-built-yet" },
      ],
    },
  });

  assert.equal(page.related?.cards[0].href, "/uk/products/maglumi-x3");
  assert.equal(page.related?.cards[1].href, undefined);
  assert.deepEqual(page.related?.cards.map((card) => card.title), ["Exists", "Not built"]);
});

function graph(page: ReturnType<typeof build>, locale: "uk" | "en" = "uk") {
  const [script] = buildJsonLd({ page, locale, siteUrl: "https://example.com" });
  return script["@graph"] as Array<Record<string, unknown>>;
}

test("JSON-LD has the page with its product and BreadcrumbList; FAQPage only with visible questions", () => {
  assert.deepEqual(graph(build()).map((item) => item["@type"]), ["WebPage", "BreadcrumbList"]);

  const withFaq = graph(build({ T10_faq: { show: true, h2: "Питання", items: [{ q: "Q?", a: "A." }] } }), "en");
  assert.deepEqual(withFaq.map((item) => item["@type"]), ["WebPage", "BreadcrumbList", "FAQPage"]);
  assert.equal(withFaq[0].url, "https://example.com/en/products/demo");
  const product = withFaq[0].mainEntity as Record<string, unknown>;
  assert.equal(product["@id"], "https://example.com/products/demo#product");
  assert.equal(product.url, "https://example.com/en/products/demo");
});

test("JSON-LD levels without a page are left out of the breadcrumb", () => {
  const [, breadcrumb] = graph(build());
  const names = (breadcrumb.itemListElement as Array<{ name: string }>).map((item) => item.name);

  assert.deepEqual(names, ["Головна", "Продукція", "Demo"]);
});

test("serialised JSON-LD cannot close the script tag", () => {
  assert.equal(serializeJsonLd({ a: "</script>" }).includes("</script>"), false);
});

test("a Markdown link in the form consent becomes a link, a bare [placeholder] still hides it", () => {
  const consent = "By submitting this form, you agree to the [privacy policy](/privacy).";
  assert.equal(hasPlaceholder(consent), false);
  assert.deepEqual(linkedText(consent), {
    before: "By submitting this form, you agree to the ",
    link: { label: "privacy policy", href: "/privacy" },
    after: ".",
  });
  assert.deepEqual(linkedText("Plain text."), { before: "Plain text.", after: "" });
  assert.equal(linkedText("You agree to the [privacy policy]."), undefined);
  assert.equal(linkedText("[policy](/privacy) and [EMAIL]"), undefined);

  const page = build({}, { form: { ...shared().contact.form, consent } });
  assert.equal(page.contact?.consent?.link?.href, "/privacy");
});

function menuTests(sizes: Record<string, number>) {
  return {
    groups: Object.entries(sizes).map(([id, size]) => ({
      id,
      name: { uk: `${id} uk`, en: `${id} en` },
      tests: Array.from({ length: size }, (_, index) => ({ id: `test-${id}-${index}`, name: `${id} ${index}` })),
    })),
  };
}

test("the test preview shows the four usual categories in order, eight tests in each", () => {
  const tests = menuTests({ "infectious-disease": 9, thyroid: 12, fertility: 9, cardiac: 5, "tumor-markers": 8 });
  const groups = previewTestGroups(tests, "en");

  assert.deepEqual(groups.map((group) => group.id), ["thyroid", "tumor-markers", "cardiac", "infectious-disease"]);
  assert.deepEqual(groups.map((group) => group.tests.length), [8, 8, 5, 8]);
  assert.equal(groups[0].name, "thyroid en");
  assert.equal(groups[0].tests[0].name, "thyroid 0");
});

test("a menu without the usual categories previews the first ones with enough tests", () => {
  const tests = menuTests({ cardiac: 16, diabetes: 7, hepatic: 25, lipids: 10, renal: 14, immune: 10 });

  assert.deepEqual(previewTestGroups(tests, "uk").map((group) => group.id), ["cardiac", "hepatic", "lipids", "renal"]);
  assert.deepEqual(previewTestGroups(undefined, "uk"), []);
});
