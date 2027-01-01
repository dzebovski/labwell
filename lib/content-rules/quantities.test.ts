import assert from "node:assert/strict";
import test from "node:test";

import { compareQuantities } from "./parity.ts";
import { normalizePack } from "./quantities.ts";

test("the same figure in the spelling of each language is equal", () => {
  for (const [uk, en] of [
    ["до 1 600 тестів/год", "up to 1,600 tests/h"],
    ["< 0,68 м²", "< 0.68 m²"],
    ["6 × 0,5 мл", "6 × 0.5 mL"],
    ["до 600 тестів на годину", "up to 600 tests per hour"],
    ["конфігурація з 4 модулів", "four-module configuration"],
    ["Скільки коштує прилад?", "How much is the D-10?"],
  ]) {
    assert.equal(compareQuantities(uk, en), undefined, uk);
  }
});

test("a different number or unit is found", () => {
  assert.match(compareQuantities("до 600 тестів/год", "up to 800 tests/h")!.message, /only in uk: 600; only in en: 800/);
  assert.match(compareQuantities("100 мкл", "100 mL")!.message, /uk: 100 µL; en: 100 mL/);
  assert.match(compareQuantities("MAGLUMI X8", "MAGLUMI X6")!.message, /only in uk: 8/);
  assert.equal(compareQuantities("300 позицій", "sample positions")!.oneSided, true);
});

test("one pack has one normal form", () => {
  assert.equal(normalizePack("6 × 0,5 мл", "uk"), normalizePack("6 x 0.5 mL", "en"));
  assert.equal(normalizePack("1 шт.", "uk"), normalizePack("1 each", "uk"));
  assert.notEqual(normalizePack("6 × 1 mL", "en"), normalizePack("6 × 3 mL", "en"));
});
