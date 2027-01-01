import { defineProduct } from "../define.ts";

// Source: https://www.snibe.com/en/product/biochemistry_analyzer/433.html
export default defineProduct({
  slug: "biossays-240-plus",
  brand: "snibe",
  navLabel: {
    en: "Biossays 240 Plus",
    uk: "Biossays 240 Plus",
  },
  itemType: {
    en: "Biochemistry analyzer",
    uk: "Біохімічний аналізатор",
  },
  keySpec: {
    en: "up to 240 tests/h",
    uk: "до 240 тестів/год",
  },
  description: {
    en: "Automated biochemistry analyzer for routine clinical chemistry testing in laboratory workflows.",
    uk: "Автоматизований біохімічний аналізатор для рутинних досліджень у лабораторних процесах.",
  },
  catalog: { group: "biochemistry", section: "equipment" },
});
