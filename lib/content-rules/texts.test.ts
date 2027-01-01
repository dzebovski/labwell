import assert from "node:assert/strict";
import test from "node:test";

import { page } from "./fixtures.ts";
import { checkTexts } from "./texts.ts";
import type { Locale } from "./types.ts";

const check = (text: string, locale: Locale = "uk", key = "lead") =>
  checkTexts([page("x8", locale, { T2_hero: { [key]: text } })]).map(({ rule, level }) => (level === "error" ? rule : `${rule} (${level})`));

test("claims LabWell does not make", () => {
  for (const text of [
    "За даними виробника",
    "площа, за даними Snibe",
    "298 параметрів",
    "ISO 13485",
    "Система за ISO",
    "понад 20 інженерів",
    "команда з 15 людей",
  ]) {
    assert.deepEqual(check(text), ["forbidden"], text);
  }
  for (const text of ["According to the manufacturer, yes", "manufacturer's data", "a team of 12", "25 service engineers"]) {
    assert.deepEqual(check(text, "en"), ["forbidden"], text);
  }
});

test("ordinary texts pass", () => {
  for (const text of ["278 параметрів", "ізоферменти", "1 298 тестів", "Навчаємо персонал", "CLIA-аналізатор, HbA1c", "Див. [послуги](/services)"]) {
    assert.deepEqual(check(text), [], text);
  }
});

test("notes of an editor", () => {
  for (const text of ["Ціна [уточнити]", "TODO", "TBD", "Lorem ipsum"]) assert.deepEqual(check(text), ["leftover"], text);
});

test("wrong letters: a mixed word, a code, a forgotten translation, an empty text", () => {
  assert.deepEqual(check("МAGLUMI X8"), ["lookalike"]);
  assert.deepEqual(check("С-310-5", "uk", "catalogNumber"), ["lookalike"]);
  assert.deepEqual(check("Характеристики", "en"), ["language"]);
  assert.deepEqual(check("  "), ["schema"]);
});

test("English units in a Ukrainian text are a warning", () => {
  assert.deepEqual(check("6 × 3 mL"), ["units (warning)"]);
  assert.deepEqual(check("6 × 3 mL", "en"), []);
  assert.deepEqual(check("1 each"), ["units (warning)"]);
});

test("misspelt test names", () => {
  const names = ["Toxo lgG", "hs-cTnl", "Na +", "IgG", "Anti-TPO", "TSH (3rd Generation)"];
  const tests = { groups: [{ id: "g", name: { uk: "Група", en: "Group" }, tests: names.map((name, index) => ({ id: `t${index}`, name })) }] };
  const findings = checkTexts([{ file: "tests.json", kind: "tests", path: "/test-menus/m", hidden: false, data: tests }]);
  assert.deepEqual(findings.map(({ value }) => value), ["Toxo lgG", "hs-cTnl", "Na +"]);
});
