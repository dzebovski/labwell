import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

import { locales, type Locale } from "../i18n/config.ts";
import { hiddenPages, isHiddenPath } from "../content/hidden.ts";
import { allPages, getRouteTarget } from "./catalog.ts";
import { loadTests } from "./site-content/load.ts";
import { buildSearchIndex, type SearchIndexLabels } from "./site-search-index.ts";
import { createSearch, GROUP_LIMIT, groupMatches, queryVariants, unpackIndex, type SearchItem } from "./site-search.ts";

function labels(locale: Locale): SearchIndexLabels {
  return JSON.parse(readFileSync(new URL(`../i18n/dictionaries/${locale}.json`, import.meta.url), "utf8"));
}

const itemsOf = (locale: Locale) => unpackIndex(buildSearchIndex(locale, labels(locale)));
const items = itemsOf("uk");
const search = createSearch(items);
const names = (query: string) => search(query).map((match) => match.item.name);

test("finds products by name in any letter case, products before their tests", () => {
  for (const query of ["maglumi", "MAGLUMI", "  Maglumi "]) {
    const found = names(query);
    for (const name of ["MAGLUMI X3", "MAGLUMI X6", "MAGLUMI X8", "Меню CLIA-тестів MAGLUMI"]) {
      assert.ok(found.includes(name), `${query}: ${name}`);
    }
  }
  // The name of the menu under a test is not searched, otherwise "maglumi" would list every test.
  assert.ok(search("maglumi").every((match) => match.item.kind !== "test"));
});

test("fixes the wrong keyboard layout both ways", () => {
  assert.deepEqual(names("ьфпдгьш"), names("maglumi"));
  assert.ok(names("ьфпдгьш").length > 0);
  // "біохімія" typed with the Latin layout.
  assert.ok(queryVariants(",sj[svsz").includes("біохімія"));
  assert.ok(names(",sj[svsz").includes("Біохімія"));
});

test("understands Cyrillic spelling and look-alike letters", () => {
  assert.deepEqual(names("маглумі"), names("maglumi"));
  assert.ok(names("тсх").includes("TSH (3rd Generation)"));
  assert.equal(names("СА 125")[0], "CA 125");
});

test("ignores hyphens, spaces and the small L printed instead of a capital I", () => {
  assert.equal(names("d100")[0], "D-100");
  assert.ok(names("biorad").includes("Bio-Rad"));
  assert.ok(names("toxo igg").includes("Toxo lgG"));
});

test("several words may match different parts of one item", () => {
  assert.ok(names("maglumi аналізатор").includes("MAGLUMI X8"));
  assert.deepEqual(names("maglumi zzz"), []);
});

test("nothing found and empty queries give no results", () => {
  assert.deepEqual(names("qqqqzzzz"), []);
  assert.deepEqual(names("   "), []);
  assert.deepEqual(names("-"), []);
});

test("marks the matched part of the original name", () => {
  const marked = (query: string, name: string) => {
    const mark = search(query).find((match) => match.item.name === name)?.mark;
    return mark && name.slice(...mark);
  };
  assert.equal(marked("ьфпдгьш", "MAGLUMI X8"), "MAGLUMI");
  assert.equal(marked("d100", "D-100"), "D-100");
  assert.equal(marked("anti hb", "Anti-HBs"), "Anti-HB");
});

test("groups results in a fixed order, five rows until expanded", () => {
  const item = (kind: SearchItem["kind"], name: string): SearchItem => ({ kind, name, sub: "", href: `/${name}` });
  const list = [item("section", "ab s"), ...Array.from({ length: 7 }, (_, i) => item("test", `ab ${i}`)), item("product", "ab p")];
  const matches = createSearch(list)("ab");

  const groups = groupMatches(matches);
  assert.deepEqual(groups.map((group) => [group.kind, group.matches.length, group.hidden]), [
    ["product", 1, 0],
    ["test", GROUP_LIMIT, 2],
    ["section", 1, 0],
  ]);
  const [, tests] = groupMatches(matches, new Set(["test"]));
  assert.deepEqual([tests.matches.length, tests.hidden], [7, 0]);
});

test("every result opens a live page; hidden pages are absent", () => {
  const staticPaths = new Set(["/services", "/about", "/contacts"]);
  for (const locale of locales) {
    for (const { href, name } of itemsOf(locale)) {
      assert.ok(href.startsWith(`/${locale}/`), href);
      const path = href.slice(locale.length + 1).split("?")[0];
      assert.ok(!isHiddenPath(path), `${name}: ${path} is hidden`);
      assert.ok(staticPaths.has(path) || getRouteTarget(path), `${name}: ${path} is not a page`);
    }
  }
  const hiddenNames = allPages.filter((page) => page.path in hiddenPages && page.kind === "product");
  assert.ok(hiddenNames.length > 0);
  for (const page of hiddenNames) assert.ok(!items.some((entry) => entry.name === page.navLabel.uk), page.navLabel.uk);
});

test("a test is one result with all its categories and a link that opens it", () => {
  const trab = items.filter((entry) => entry.kind === "test" && entry.name === "TRAb");
  assert.equal(trab.length, 1);
  assert.equal(trab[0].sub, "Щитоподібна залоза, Аутоімунні захворювання");
  assert.equal(trab[0].place, "Меню CLIA-тестів MAGLUMI");

  const { id } = loadTests("snibe-clia-test-menu").groups[0].tests.find((entry) => entry.name === "TRAb")!;
  assert.equal(trab[0].href, `/uk/test-menus/snibe-clia-test-menu?test=${id}`);
  assert.ok(items.some((entry) => entry.href.startsWith("/uk/test-menus/snibe-biochemistry-test-menu?test=")));
});

test("the index stays small", () => {
  for (const locale of locales) {
    const size = Buffer.byteLength(JSON.stringify(buildSearchIndex(locale, labels(locale))));
    assert.ok(size < 60_000, `${locale}: ${size} bytes`);
  }
});
