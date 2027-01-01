import { defineProduct } from "../define.ts";

// Source: https://www.snibe.com/en/product/biochemistry_analyzer/84.html
export default defineProduct({
  slug: "biossays-c8",
  brand: "snibe",
  navLabel: {
    en: "Biossays C8",
    uk: "Biossays C8",
  },
  itemType: {
    en: "Biochemistry analyzer",
    uk: "Біохімічний аналізатор",
  },
  keySpec: {
    en: "up to 1,600 tests/h",
    uk: "до 1 600 тестів/год",
  },
  description: {
    en: "Automated biochemistry analyzer for medium and large laboratories: up to 1,600 tests per hour.",
    uk: "Автоматичний біохімічний аналізатор для середніх і великих лабораторій: до 1 600 тестів на годину.",
  },
  catalog: { group: "biochemistry", section: "equipment" },
});
