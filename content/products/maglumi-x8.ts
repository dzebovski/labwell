import { defineProduct } from "../define.ts";

// Source: https://www.snibe.com/en/product/CLIA_analyzer/40.html
export default defineProduct({
  slug: "maglumi-x8",
  brand: "snibe",
  navLabel: {
    en: "MAGLUMI X8",
    uk: "MAGLUMI X8",
  },
  itemType: {
    en: "CLIA analyzer",
    uk: "CLIA-аналізатор",
  },
  keySpec: {
    en: "up to 600 tests/h",
    uk: "до 600 тестів/год",
  },
  description: {
    en: "Automated CLIA analyzer for medium and large laboratories, with up to 600 tests per hour per module and scalable configurations.",
    uk: "Автоматизований аналізатор CLIA для середніх і великих лабораторій: до 600 тестів на годину на модуль і масштабовані конфігурації.",
  },
  catalog: { group: "immunoassay", section: "equipment" },
});
