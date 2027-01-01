import assert from "node:assert/strict";
import test from "node:test";

import { entry, page, places, site } from "./fixtures.ts";
import { checkContacts, checkPhotos, checkRegistry, checkSeo } from "./pages.ts";
import type { ContentFile, Locale } from "./types.ts";

test("search texts: length and copies", () => {
  const good = page("x8", "uk");
  assert.deepEqual(checkSeo([good, page("x6", "uk")]), []);
  const { description } = (good.data as { seo: { description: string } }).seo;
  assert.deepEqual(places(checkSeo([page("x6", "uk", { seo: { title: "A".repeat(140), description } })])), ["seo seo.title"]);
  assert.deepEqual(places(checkSeo([good, page("x6", "uk", { seo: { title: "x6 — another title | LabWell", description } })])), ["duplicate seo.description"]);
});

test("the page, its entry and its brand agree", () => {
  assert.deepEqual(checkRegistry(site([entry("x8"), page("x8", "uk"), page("x8", "en")])), []);
  const check = (data: Record<string, unknown>) => places(checkRegistry(site([entry("x8"), page("x8", "uk", data)])));
  assert.deepEqual(check({ T1_breadcrumbs: ["Home", "x9"] }), ["name T1_breadcrumbs[1]"]);
  assert.deepEqual(check({ brand: "Snibee" }), ["name brand"]);
  assert.deepEqual(check({ brand: "Bio-Rad" }), ["name brand"]);
});

test("texts without an entry, an entry without texts, texts in two folders", () => {
  assert.match(checkRegistry(site([page("x8", "uk")]))[0].message, /in no menu/);
  assert.match(checkRegistry(site([entry("x8")]))[0].message, /no readable/);
  const copy = page("x8", "uk", {}, { kind: "group", file: "content/groups/x8/uk.json" });
  assert.match(checkRegistry(site([entry("x8"), page("x8", "uk"), copy]))[0].message, /two folders/);
});

test("photos and their descriptions", () => {
  assert.deepEqual(places(checkPhotos(site([page("x8", "uk")], { hasPublicFile: () => false }))), ["photo T2_hero.image"]);
  assert.deepEqual(places(checkPhotos(site([page("x8", "en", { T2_hero: { image: { alt: "main.webp" } } })]))), ["photo T2_hero.image.alt"]);
});

const shared = (locale: Locale, phone: string): ContentFile => ({
  file: `content/shared/${locale}.json`,
  kind: "shared",
  locale,
  hidden: false,
  data: { contact: { phone, email: "info@example.ua" } },
});

test("one phone and one e-mail on the whole site", () => {
  const phone = "+38 (044) 123-45-67";
  assert.deepEqual(checkContacts([shared("uk", phone), shared("en", phone), page("x8", "uk", { a: `Пишіть: info@example.ua, ${phone}` })]), []);
  assert.deepEqual(places(checkContacts([shared("uk", "зателефонуйте"), shared("en", "зателефонуйте")])), ["contact contact.phone", "contact contact.phone"]);
  assert.deepEqual(places(checkContacts([shared("uk", phone), shared("en", "+38 (044) 123-45-68")])), ["contact contact.phone"]);
  assert.deepEqual(places(checkContacts([shared("uk", phone), page("x8", "uk", { a: "old@example.ua" })])), ["contact a"]);
});
