// ПРИХОВАНО: видалити після затвердження сайту (перемикач — content/hidden.ts)
import { defineProduct } from "../define.ts";

export default defineProduct({
  slug: "maglumi-m-series",
  brand: "snibe",
  navLabel: {
    en: "MAGLUMI M Series",
    uk: "MAGLUMI M Series",
  },
  itemType: {
    en: "Series of CLIA analyzers",
    uk: "Серія CLIA-аналізаторів",
  },
  keySpec: {
    en: "up to 180 tests/h",
    uk: "до 180 тестів/год",
  },
  seoTitle: {
    en: "MAGLUMI M Series — Snibe CLIA analyzers",
    uk: "MAGLUMI M Series — CLIA-аналізатори Snibe",
  },
  description: {
    en: "MAGLUMI M Series includes four automated Snibe CLIA analyzers with throughput up to 180 tests/h and 16–144 sample positions. Supplied in Ukraine by LabWell.",
    uk: "MAGLUMI M Series — чотири автоматичні CLIA-аналізатори Snibe з продуктивністю до 180 тестів/год і 16–144 позиціями для зразків. LabWell, Україна.",
  },
  sourceUrl: "https://www.snibe.com/en/product/CLIA_analyzer/",
  // Колишнє місце в меню: group "equipment", section "clia", order -1.
  catalog: { group: "immunoassay", section: "equipment" },
});
