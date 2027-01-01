// ПРИХОВАНО: видалити після затвердження сайту (перемикач — content/hidden.ts)
import { defineProduct } from "../define.ts";

// Source: https://www.snibe.com/en/product/CLIA_analyzer/342.html
export default defineProduct({
  slug: "maglumi-x10",
  brand: "snibe",
  navLabel: {
    en: "MAGLUMI X10",
    uk: "MAGLUMI X10",
  },
  itemType: {
    en: "CLIA analyzer",
    uk: "CLIA-аналізатор",
  },
  keySpec: {
    en: "up to 1,000 tests/h",
    uk: "до 1 000 тестів/год",
  },
  description: {
    en: "High-throughput chemiluminescence immunoassay system for medium and large clinical laboratories; up to 1,000 tests per hour per module.",
    uk: "Високопродуктивна система хемілюмінесцентного імуноаналізу для середніх і великих клінічних лабораторій; до 1 000 тестів на годину на модуль.",
  },
  // Колишнє місце в меню: group "equipment", section "clia".
  catalog: { group: "immunoassay", section: "equipment" },
});
