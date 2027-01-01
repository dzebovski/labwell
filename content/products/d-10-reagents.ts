import { defineProduct } from "../define.ts";

// Source: https://www.bio-rad.com/en-pl/product/d-10-hemoglobin-testing-system?ID=b69d270d-0aef-473f-ae33-439a56d9128f
export default defineProduct({
  slug: "d-10-reagents",
  brand: "bio-rad",
  navLabel: {
    en: "Reagents for D-10",
    uk: "Реагенти до D-10",
  },
  itemType: {
    en: "Reagents and consumables",
    uk: "Реагенти й витратні матеріали",
  },
  keySpec: {
    en: "400 HbA1c tests per pack",
    uk: "400 тестів HbA1c у наборі",
  },
  description: {
    en: "Bio-Rad reagents for the D-10 system: 400-test HbA1c packs, Dual Program for HbA2/F/A1c, controls and consumables. Supplied in Ukraine by LabWell.",
    uk: "Реагенти Bio-Rad до системи D-10: набори на 400 тестів HbA1c і Dual Program для HbA2/F/A1c, контролі та витратні матеріали. Постачання в Україні — LabWell.",
  },
  parent: "d-10",
  catalog: { group: "diabetes", section: "d-10" },
});
