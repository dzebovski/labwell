/** Numbers with their units, read the same way from Ukrainian and English text. */
import type { Locale } from "./types.ts";

export type Quantity = {
  number: string;
  unit?: string;
  /** Part of a name: D-10, MAGLUMI X8, HbA1c. */
  inName: boolean;
};

const unitNames: Readonly<Record<string, string>> = {
  мл: "mL", ml: "mL", mL: "mL",
  мкл: "µL", µL: "µL", μL: "µL", µl: "µL", μl: "µL",
  л: "L", L: "L",
  мм: "mm", mm: "mm", см: "cm", cm: "cm", м: "m", m: "m",
  нм: "nm", nm: "nm", мкм: "µm", µm: "µm", μm: "µm",
  "м²": "m²", "m²": "m²",
  г: "g", g: "g", кг: "kg", kg: "kg",
  год: "h", h: "h", hour: "h", hours: "h", година: "h", години: "h", годин: "h",
  хв: "min", min: "min", minute: "min", minutes: "min", хвилина: "min", хвилини: "min", хвилин: "min",
  с: "s", s: "s", sec: "s", second: "s", seconds: "s", секунд: "s", секунди: "s",
  день: "day", дні: "day", днів: "day", day: "day", days: "day",
  місяць: "month", місяці: "month", місяців: "month", month: "month", months: "month",
  "°C": "°C", "°С": "°C", "%": "%",
  В: "V", V: "V", Вт: "W", W: "W", кВт: "kW", kW: "kW", Гц: "Hz", Hz: "Hz",
  // Packs: "1 each" and "1 шт." are the same pack.
  шт: "pc", each: "pc", unit: "pc", units: "pc",
};

const space = "[ \\u00a0\\u202f]";
const numberPattern: Record<Locale, string> = {
  // "1 000", "0,68"; a decimal point occurs in names and in packs copied from the manufacturer.
  uk: `\\d{1,3}(?:${space}\\d{3})+(?!\\d)(?:[.,]\\d+)?|\\d+(?:[.,]\\d+)?`,
  // "1,000", "0.68"
  en: "\\d{1,3}(?:,\\d{3})+(?!\\d)(?:\\.\\d+)?|\\d+(?:\\.\\d+)?",
};
/** "600 тестів/год": the unit is the part after the slash. */
const unitPattern = `(?:${space}?(?:\\p{L}+\\/)?(°[CС]|%|[мm]²|[\\p{L}]+))?`;
const patterns: Record<Locale, RegExp> = {
  uk: new RegExp(`(${numberPattern.uk})${unitPattern}`, "gu"),
  en: new RegExp(`(${numberPattern.en})${unitPattern}`, "gu"),
};

export function quantitiesOf(text: string, locale: Locale): Quantity[] {
  return [...text.matchAll(patterns[locale])].map(({ 1: number, 2: unit, index }) => ({
    number:
      locale === "en"
        ? number.replaceAll(",", "")
        : number.replace(new RegExp(space, "gu"), "").replace(",", "."),
    unit: unit === undefined ? undefined : unitNames[unit],
    inName: /\p{Script=Latin}-?$/u.test(text.slice(0, index)),
  }));
}

const numberWords: readonly [string, RegExp][] = [
  ["1", /(?<!\p{L})(один|одн\p{L}+|one|single)(?!\p{L})/iu],
  ["2", /(?<!\p{L})(два|дві|двох|двома|подвійн\p{L}+|two|double|dual)(?!\p{L})/iu],
  ["3", /(?<!\p{L})(три|трьох|трьома|three|triple)(?!\p{L})/iu],
  ["4", /(?<!\p{L})(чотири\p{L}*|чотирьо\p{L}+|four)(?!\p{L})/iu],
  ["5", /(?<!\p{L})(п['’ʼ]ят\p{L}{0,3}|five)(?!\p{L})/iu],
  ["6", /(?<!\p{L})(шіст\p{L}{1,3}|шест\p{L}{1,3}|six)(?!\p{L})/iu],
  ["7", /(?<!\p{L})(сім|сем\p{L}{1,3}|seven)(?!\p{L})/iu],
  ["8", /(?<!\p{L})(вісім|восьм\p{L}{1,3}|eight)(?!\p{L})/iu],
  ["9", /(?<!\p{L})(дев['’ʼ]ят\p{L}{0,3}|nine)(?!\p{L})/iu],
  ["10", /(?<!\p{L})(десят\p{L}{1,3}|ten)(?!\p{L})/iu],
];

/** "four-module" says the same as "4 модулі". */
export function saysInWords(text: string, number: string): boolean {
  return numberWords.some(([digits, word]) => digits === number && word.test(text));
}

/** A pack size in one spelling: "6 × 0,5 мл" and "6 x 0.5 mL" are equal. */
export function normalizePack(pack: string, locale: Locale): string {
  return pack
    .replace(patterns[locale], (match, number: string, unit: string | undefined) => {
      const [quantity] = quantitiesOf(match, locale);
      return quantity.unit || !unit ? `${quantity.number}${quantity.unit ?? ""}` : match.replace(number, quantity.number);
    })
    .toLowerCase()
    .replace(/[×хx*]/gu, "x")
    .replace(/[\s\u00a0\u202f.]+(?=\D|$)/gu, "")
    .replace(/\s+/gu, "");
}
