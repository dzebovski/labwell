// ПРИХОВАНО: видалити після затвердження сайту (перемикач — content/hidden.ts)
import { defineProduct } from "../define.ts";

// Source: https://www.snibe.com/en/product/biochemistry_analyzer/86.html
export default defineProduct({
  slug: "biossays-e6-plus",
  brand: "snibe",
  navLabel: {
    en: "Biossays E6 Plus",
    uk: "Biossays E6 Plus",
  },
  itemType: {
    en: "Biochemistry analyzer",
    uk: "Біохімічний аналізатор",
  },
  description: {
    en: "Automated biochemistry and electrolyte analyzer for clinical laboratory testing.",
    uk: "Автоматизований біохімічний аналізатор та аналізатор електролітів для клінічних лабораторій.",
  },
  // Колишнє місце в меню: group "equipment", section "biochemistry".
  catalog: { group: "biochemistry", section: "equipment" },
});
