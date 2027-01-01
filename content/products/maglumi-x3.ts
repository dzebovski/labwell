import { defineProduct } from "../define.ts";

// Source: https://www.snibe.com/en/product/CLIA_analyzer/43.html
export default defineProduct({
  slug: "maglumi-x3",
  brand: "snibe",
  navLabel: {
    en: "MAGLUMI X3",
    uk: "MAGLUMI X3",
  },
  itemType: {
    en: "CLIA analyzer",
    uk: "CLIA-аналізатор",
  },
  keySpec: {
    en: "up to 200 tests/h",
    uk: "до 200 тестів/год",
  },
  description: {
    en: "Compact fully automated CLIA analyzer for small and medium laboratories, with throughput of up to 200 tests per hour.",
    uk: "Компактний повністю автоматизований аналізатор CLIA для малих і середніх лабораторій, продуктивність до 200 тестів на годину.",
  },
  catalog: { group: "immunoassay", section: "equipment" },
});
