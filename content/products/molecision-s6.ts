// ПРИХОВАНО: видалити після затвердження сайту (перемикач — content/hidden.ts)
import { defineProduct } from "../define.ts";

export default defineProduct({
  slug: "molecision-s6",
  brand: "snibe",
  navLabel: {
    en: "Molecision S6",
    uk: "Molecision S6",
  },
  itemType: {
    en: "Molecular analyzer",
    uk: "Молекулярний аналізатор",
  },
  seoTitle: {
    en: "Molecision S6 Molecular Analyzer | Snibe",
    uk: "Molecision S6 Молекулярний аналізатор | Snibe",
  },
  description: {
    en: "Molecision molecular diagnostics system for laboratory testing workflows.",
    uk: "Система молекулярної діагностики Molecision для лабораторних досліджень.",
  },
  sourceUrl: "https://www.snibe.com/en/product/Molecular/66.html",
  // Колишнє місце в меню: group "equipment", section "molecular".
  catalog: { group: "molecular" },
});
