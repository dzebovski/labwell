import assert from "node:assert/strict";
import test from "node:test";

import { splitModelNames } from "./model-names.ts";

const names = (title: string) => splitModelNames(title).filter((part) => part.unbreakable).map((part) => part.text);

test("names with a hyphen and a word with its model number stay on one line", () => {
  assert.deepEqual(names("Діабет — системи Bio-Rad для визначення HbA1c"), ["Bio-Rad"]);
  assert.deepEqual(names("Системи Bio-Rad D-10 і D-100 визначають HbA1c"), ["Bio-Rad", "D-10", "D-100"]);
  assert.deepEqual(names("Що таке IH-500 NEXT і для кого вона"), ["IH-500"]);
  assert.deepEqual(names("MAGLUMI X8 — аналізатор"), ["MAGLUMI X8"]);
  assert.deepEqual(names("Benefits of Biossays 240 Plus"), ["Biossays 240"]);
});

test("punctuation never separates from a name", () => {
  assert.deepEqual(names("Питання про (D-10), «Bio-Rad» та MAGLUMI X8: що обрати?"), ["(D-10),", "«Bio-Rad»", "MAGLUMI X8:"]);
});

test("other words can break as usual", () => {
  for (const title of ["", "Контроль якості", "ID-Centrifuge L", "Load-and-Go Quality Controls", "HbA2/F/A1c"]) {
    assert.deepEqual(names(title), [], title);
  }
});

test("the text of a title is never changed", () => {
  for (const title of ["Bio-Rad", "D-10", " — MAGLUMI X8 і Bio-Rad D-10 ", "1\u00a0600 тестів, 4 модулі", "Контролі"]) {
    assert.equal(splitModelNames(title).map((part) => part.text).join(""), title);
  }
});
