// ПРИХОВАНО: видалити після затвердження сайту (перемикач — content/hidden.ts)
import { defineProduct } from "../define.ts";

// Source: https://www.snibe.com/en/product/CLIA_analyzer/
export default defineProduct({
  slug: "maglumi",
  brand: "snibe",
  navLabel: {
    en: "MAGLUMI X analyzers",
    uk: "Аналізатори MAGLUMI X",
  },
  itemType: {
    en: "CLIA analyzer series overview",
    uk: "Огляд серії CLIA-аналізаторів",
  },
  description: {
    en: "Compare MAGLUMI X3, X6, X8 and X10 automated CLIA analyzers by throughput, sample positions and reagent positions. Consultation from LabWell in Ukraine.",
    uk: "Порівняйте автоматичні CLIA-аналізатори MAGLUMI X3, X6, X8 і X10 за продуктивністю, позиціями для зразків і реагентів. Консультація LabWell в Україні.",
  },
  // Колишнє місце в меню: group "equipment", section "clia", order -2.
  catalog: { group: "immunoassay", section: "equipment" },
});
