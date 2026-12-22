// ПРИХОВАНО: видалити після затвердження сайту (перемикач — content/hidden.ts)
import { defineProduct } from "../define.ts";

export default defineProduct({
  slug: "hemolumi-h6",
  brand: "snibe",
  navLabel: {
    en: "Hemolumi H6",
    uk: "Hemolumi H6",
  },
  itemType: {
    en: "Coagulation analyzer",
    uk: "Коагулологічний аналізатор",
  },
  seoTitle: {
    en: "Hemolumi H6 Coagulation Analyzer | Snibe",
    uk: "Hemolumi H6 Коагулологічний аналізатор | Snibe",
  },
  description: {
    en: "Automated coagulation analyzer combining clotting and optical detection for hemostasis testing.",
    uk: "Автоматизований коагулологічний аналізатор, що поєднує клотинговий та оптичний методи детекції для дослідження гемостазу.",
  },
  sourceUrl: "https://www.snibe.com/en/product/coagulation_analyzer/658.html",
  // Колишнє місце в меню: group "equipment", section "hemostasis".
  catalog: { group: "hemostasis" },
});
