/** uk.json and en.json of one page must say the same: structure, codes, links, numbers and units. */
import { quantitiesOf, saysInWords, type Quantity } from "./quantities.ts";
import type { ContentFile, Finding, Locale } from "./types.ts";
import { childField, isRecord, isTechnical, quote, stringsOf } from "./walk.ts";

/** Plural forms that only one of the languages has. */
const languageOwnKeys = new Set(["few", "many"]);

function difference(from: readonly string[], remove: readonly string[]): string[] {
  const rest = [...remove];
  return from.filter((item) => {
    const index = rest.indexOf(item);
    if (index < 0) return true;
    rest.splice(index, 1);
    return false;
  });
}

const withUnit = (items: readonly Quantity[]) => items.filter((item) => item.unit).map((item) => `${item.number} ${item.unit}`);

/** What the two texts disagree on; undefined when their numbers and units match. */
export function compareQuantities(uk: string, en: string): { message: string; oneSided: boolean } | undefined {
  if (uk === en) return undefined;
  const quantities = { uk: quantitiesOf(uk, "uk"), en: quantitiesOf(en, "en") };
  const numbers = { uk: quantities.uk.map((item) => item.number), en: quantities.en.map((item) => item.number) };
  const onlyUk = difference(numbers.uk, numbers.en).filter((number) => !saysInWords(en, number));
  const onlyEn = difference(numbers.en, numbers.uk).filter((number) => !saysInWords(uk, number));
  // One language may name the model where the other says "the analyzer".
  const isName = (list: readonly Quantity[], number: string) => list.some((item) => item.number === number && item.inName);
  const namesOnly =
    (!onlyUk.length && onlyEn.every((number) => isName(quantities.en, number))) ||
    (!onlyEn.length && onlyUk.every((number) => isName(quantities.uk, number)));
  if (!namesOnly) {
    const side = (list: string[], locale: Locale) => (list.length ? `only in ${locale}: ${list.join(", ")}` : "");
    return {
      message: `the numbers differ (${[side(onlyUk, "uk"), side(onlyEn, "en")].filter(Boolean).join("; ")})`,
      oneSided: !onlyUk.length || !onlyEn.length,
    };
  }

  // A unit is compared only when both texts have a known one by the same number.
  const ukUnits = withUnit(quantities.uk);
  const enUnits = withUnit(quantities.en);
  const enNumbers = new Set(quantities.en.filter((item) => item.unit).map((item) => item.number));
  const ukNumbers = new Set(quantities.uk.filter((item) => item.unit).map((item) => item.number));
  const ukRest = difference(ukUnits, enUnits).filter((item) => enNumbers.has(item.split(" ")[0]));
  const enRest = difference(enUnits, ukUnits).filter((item) => ukNumbers.has(item.split(" ")[0]));
  if (ukRest.length && enRest.length) {
    return { message: `the units differ (uk: ${ukRest.join(", ")}; en: ${enRest.join(", ")})`, oneSided: false };
  }
  return undefined;
}

type Report = (field: string, message: string, fix: string) => void;

function compareTexts(uk: string, en: string, field: string, report: Report) {
  const result = compareQuantities(uk, en);
  if (!result) return;
  // The search texts are written for each language, so one may leave a figure out, but not contradict the other.
  if (result.oneSided && field.startsWith("seo.")) return;
  report(
    field,
    `${result.message}. uk: ${quote(uk)}, en: ${quote(en)}`,
    "Check the figure with the source and write the same one in both languages.",
  );
}

function compareNodes(uk: unknown, en: unknown, field: string, key: string, report: Report) {
  if (Array.isArray(uk) && Array.isArray(en)) {
    if (uk.length !== en.length) {
      report(field, `uk has ${uk.length} items, en has ${en.length}`, "Add, remove or reorder items in both languages together.");
      return;
    }
    uk.forEach((item, index) => compareNodes(item, en[index], childField(field, index), key, report));
    return;
  }
  if (isRecord(uk) && isRecord(en)) {
    if (uk.show !== en.show) {
      report(field, `"show" is ${uk.show} in uk and ${en.show} in en`, "Show or hide the block in both languages.");
      return;
    }
    for (const name of new Set([...Object.keys(uk), ...Object.keys(en)])) {
      if (languageOwnKeys.has(name)) continue;
      const place = childField(field, name);
      if (!(name in uk)) report(place, "the field is in en, but not in uk", "Add it to uk.json or remove it from en.json.");
      else if (!(name in en)) report(place, "the field is in uk, but not in en", "Add it to en.json or remove it from uk.json.");
      else compareNodes(uk[name], en[name], place, name, report);
    }
    return;
  }
  if (typeof uk !== "string" || typeof en !== "string") {
    if (uk !== en) report(field, `uk has ${JSON.stringify(uk)}, en has ${JSON.stringify(en)}`, "Use the same value in both languages.");
    return;
  }
  if (isTechnical(key)) {
    if (uk !== en) report(field, `uk has ${quote(uk)}, en has ${quote(en)}`, "This value must be the same in both languages.");
    return;
  }
  compareTexts(uk, en, field, report);
}

export function checkParity(files: readonly ContentFile[]): Finding[] {
  const findings: Finding[] = [];
  const reporter = (file: string): Report => (field, message, fix) =>
    findings.push({ rule: "parity", level: "error", file, field, message, fix });

  const byName = new Map(files.map((file) => [file.file, file]));
  for (const uk of files) {
    if (uk.locale === "uk") {
      const en = byName.get(uk.file.replace(/uk\.json$/, "en.json"));
      if (en && en !== uk) compareNodes(uk.data, en.data, "", "", reporter(en.file));
      continue;
    }
    if (uk.locale) continue;
    // Files that hold both languages: { uk: "…", en: "…" }.
    const texts = stringsOf(uk);
    const english = new Map(texts.filter((text) => text.locale === "en").map((text) => [text.field, text]));
    for (const text of texts) {
      if (text.locale !== "uk") continue;
      const field = text.field.replace(/uk$/, "");
      const pair = english.get(`${field}en`);
      if (pair) compareTexts(text.value, pair.value, field.replace(/\.$/, ""), reporter(uk.file));
    }
  }
  return findings;
}
