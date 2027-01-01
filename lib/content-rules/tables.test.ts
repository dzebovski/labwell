import assert from "node:assert/strict";
import test from "node:test";

import { page, places } from "./fixtures.ts";
import { checkCatalogNumbers, checkCounts, checkTables, checkTestList } from "./tables.ts";
import type { ContentFile } from "./types.ts";

const table = (columns: string[], rows: Record<string, unknown>[], slug = "controls") =>
  page(slug, "en", { T6_items: { show: true, h2: "Items", columns, rows } });

test("columns and numbers of a price list", () => {
  const row = { catalogNumber: "640", name: "Lipids", packSize: "6 × 3 mL" };
  assert.deepEqual(checkTables([table(["No.", "Name", "Pack"], [row])]), []);
  assert.deepEqual(places(checkTables([table(["No.", "Name"], [row])])), ["table T6_items.columns"]);
  assert.deepEqual(places(checkTables([table(["No.", "Name"], [{ name: "Lipids" }])])), ["table T6_items.rows[0]"]);
});

test("a table with a number per level", () => {
  const columns = ["Control", "Level 1", "Level 2"];
  const good = { name: "A", catalogNumbers: ["1", "2"] };
  assert.deepEqual(checkTables([table(columns, [good])]), []);
  assert.deepEqual(places(checkTables([table(columns, [good, { name: "B", catalogNumbers: ["3"] }])])), ["table T6_items.rows[1].catalogNumbers"]);
  assert.deepEqual(places(checkTables([table(columns, [good, { name: "B", catalogNumber: "3" }])])), ["table T6_items.rows[1]"]);
});

test("one catalogue number has one name and one pack", () => {
  const columns = ["No.", "Name", "Pack"];
  const first = table(columns, [{ catalogNumber: "740", name: "Diabetes", packSize: "6 × 0.5 mL" }], "d-10");
  const same = table(columns, [{ catalogNumber: "740", name: "Diabetes", packSize: "6 x 0.5 mL" }], "d-100");
  const other = table(columns, [{ catalogNumber: "740", name: "Lipids", packSize: "6 × 5 mL" }], "d-100");
  assert.deepEqual(checkCatalogNumbers([first, same]), []);
  assert.deepEqual(places(checkCatalogNumbers([first, other])), ["pack T6_items.rows[0].name", "pack T6_items.rows[0].packSize"]);
});

const list = (groups: [string, string][][]): ContentFile => ({
  file: "tests.json",
  kind: "tests",
  path: "/test-menus/m",
  hidden: false,
  data: { groups: groups.map((tests, index) => ({ id: `g${index}`, name: { uk: "Г", en: "G" }, tests: tests.map(([id, name]) => ({ id, name })) })) },
});

test("a test may be in two groups, but only under one id and once in a group", () => {
  assert.deepEqual(checkTestList([list([[["a", "CK"]], [["a", "CK"]]])]), []);
  assert.deepEqual(places(checkTestList([list([[["a", "CK"]], [["b", "CK"]]])])), ["duplicate groups[1].tests[0]"]);
  assert.deepEqual(places(checkTestList([list([[["a", "CK"], ["a", "CK"]]])])), ["duplicate groups[0].tests[1]"]);
});

test("figures of a test menu match the list", () => {
  const menu = (groups: string): ContentFile => ({
    ...page("m", "en", { C1_hero: { h1: "Menu", stats: [{ value: "2", label: "tests in the menu" }, { value: groups, label: "test groups" }] } }),
    kind: "test-menu",
    path: "/test-menus/m",
  });
  const tests = list([[["a", "CK"]], [["b", "AFP"]]]);
  assert.deepEqual(checkCounts([tests, menu("2")]), []);
  assert.deepEqual(places(checkCounts([tests, menu("3")])), ["count C1_hero.stats[1]"]);
});

test("a figure that counts the rows of a page", () => {
  const eqas = (value: string) =>
    page("external-quality-control", "en", {
      T2_hero: { keyFacts: [{ value, label: "programs" }] },
      T6_items: { show: true, columns: ["No.", "Name"], rows: [{ name: "A", catalogNumber: "1" }] },
    });
  assert.deepEqual(checkCounts([eqas("1 programs")]), []);
  assert.deepEqual(places(checkCounts([eqas("18 programs")])), ["count T2_hero.keyFacts[0].value"]);
});
