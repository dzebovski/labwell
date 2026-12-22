// ПРИХОВАНО: видалити після затвердження сайту (перемикач — content/hidden.ts)
import { defineProduct } from "../define.ts";

export default defineProduct({
  slug: "evolis-system",
  brand: "bio-rad",
  navLabel: {
    en: "EVOLIS System",
    uk: "EVOLIS System",
  },
  itemType: {
    en: "Automated EIA processor",
    uk: "Автоматизований EIA-процесор",
  },
  seoTitle: {
    en: "EVOLIS System — automated EIA processor",
    uk: "EVOLIS System — автоматизований EIA-процесор",
  },
  description: {
    en: "EVOLIS System is an open Bio-Rad EIA processor for laboratories handling 30,000–100,000 tests annually. Supply and maintenance in Ukraine from LabWell.",
    uk: "EVOLIS System — відкритий EIA-процесор Bio-Rad для лабораторій із навантаженням 30 000–100 000 тестів на рік. Постачання й обслуговування в Україні — LabWell.",
  },
  sourceUrl: "https://www.bio-rad.com/",
  // Колишнє місце в меню: group "equipment", section "autoimmune-infectious".
  catalog: { group: "autoimmune-infectious" },
});
