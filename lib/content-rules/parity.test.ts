import assert from "node:assert/strict";
import test from "node:test";

import { entry, page, places } from "./fixtures.ts";
import { checkParity } from "./parity.ts";

const compare = (uk: Record<string, unknown>, en: Record<string, unknown>) =>
  places(checkParity([page("x8", "uk", { seo: {}, ...uk }), page("x8", "en", { seo: {}, ...en })]));

test("the same structure with translated texts passes", () => {
  assert.deepEqual(compare({ rows: [{ label: "Зразки", value: "до 1 600" }] }, { rows: [{ label: "Samples", value: "up to 1,600" }] }), []);
});

test("differences in structure, codes, links and figures", () => {
  assert.deepEqual(compare({ rows: [1, 2] }, { rows: [1] }), ["parity rows"]);
  assert.deepEqual(compare({ a: { b: "х" } }, { a: {} }), ["parity a.b"]);
  assert.deepEqual(compare({ T9: { show: true } }, { T9: { show: false } }), ["parity T9"]);
  assert.deepEqual(compare({ row: { catalogNumber: "740" } }, { row: { catalogNumber: "741" } }), ["parity row.catalogNumber"]);
  assert.deepEqual(compare({ cta: { href: "#specs" } }, { cta: { href: "#items" } }), ["parity cta.href"]);
  assert.deepEqual(compare({ value: "600 тестів" }, { value: "800 tests" }), ["parity value"]);
});

test("a search description may leave a figure out, but not contradict", () => {
  assert.deepEqual(compare({ seo: { description: "до 600 тестів, 300 зразків" } }, { seo: { description: "up to 600 tests" } }), []);
  assert.deepEqual(compare({ seo: { description: "до 600 тестів" } }, { seo: { description: "up to 800 tests" } }), ["parity seo.description"]);
});

test("texts that hold both languages in one file", () => {
  const file = entry("x8", { data: { keySpec: { uk: "до 600 тестів/год", en: "up to 800 tests/h" } } });
  assert.deepEqual(places(checkParity([file])), ["parity keySpec"]);
});
