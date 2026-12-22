// ПРИХОВАНО: видалити після затвердження сайту (перемикач — content/hidden.ts)
import { defineProduct } from "../define.ts";

export default defineProduct({
  slug: "biossays-c10",
  brand: "snibe",
  navLabel: {
    en: "Biossays C10",
    uk: "Biossays C10",
  },
  itemType: {
    en: "Biochemistry analyzer",
    uk: "Біохімічний аналізатор",
  },
  seoTitle: {
    en: "Biossays C10 Biochemistry Analyzer | Snibe",
    uk: "Biossays C10 Біохімічний аналізатор | Snibe",
  },
  description: {
    en: "Automated clinical chemistry analyzer with biochemistry and ISE testing, flexible scalability and high sample throughput.",
    uk: "Автоматизований біохімічний аналізатор із тестуванням ISE, гнучким масштабуванням і високою пропускною здатністю зразків.",
  },
  sourceUrl: "https://www.snibe.com/en/product/biochemistry_analyzer/652.html",
  // Колишнє місце в меню: group "equipment", section "biochemistry".
  catalog: { group: "biochemistry", section: "equipment" },
});
