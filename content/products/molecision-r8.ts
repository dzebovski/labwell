// ПРИХОВАНО: видалити після затвердження сайту (перемикач — content/hidden.ts)
import { defineProduct } from "../define.ts";

export default defineProduct({
  slug: "molecision-r8",
  brand: "snibe",
  navLabel: {
    en: "Molecision R8",
    uk: "Molecision R8",
  },
  itemType: {
    en: "Molecular analyzer",
    uk: "Молекулярний аналізатор",
  },
  seoTitle: {
    en: "Molecision R8 Molecular Analyzer | Snibe",
    uk: "Molecision R8 Молекулярний аналізатор | Snibe",
  },
  description: {
    en: "Molecision molecular diagnostics instrument for clinical testing workflows.",
    uk: "Прилад Molecision для молекулярної діагностики в клінічних дослідженнях.",
  },
  sourceUrl: "https://www.snibe.com/en/product/Molecular/87.html",
  // Колишнє місце в меню: group "equipment", section "molecular".
  catalog: { group: "molecular" },
});
