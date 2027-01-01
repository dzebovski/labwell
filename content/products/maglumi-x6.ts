import { defineProduct } from "../define.ts";

// Source: https://www.snibe.com/en/product/CLIA_analyzer/42.html
export default defineProduct({
  slug: "maglumi-x6",
  brand: "snibe",
  navLabel: {
    en: "MAGLUMI X6",
    uk: "MAGLUMI X6",
  },
  itemType: {
    en: "CLIA analyzer",
    uk: "CLIA-аналізатор",
  },
  keySpec: {
    en: "up to 450 tests/h",
    uk: "до 450 тестів/год",
  },
  description: {
    en: "Scalable chemiluminescence immunoassay system for laboratories with high test demand; throughput of up to 450 tests per hour.",
    uk: "Масштабована система хемілюмінесцентного імуноаналізу для лабораторій із великим навантаженням; продуктивність до 450 тестів на годину.",
  },
  catalog: { group: "immunoassay", section: "equipment" },
});
