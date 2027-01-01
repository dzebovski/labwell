// ПРИХОВАНО: видалити після затвердження сайту (перемикач — content/hidden.ts)
import { defineProduct } from "../define.ts";

// Source: https://www.snibe.com/en/product/biochemistry_analyzer/652.html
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
  description: {
    en: "Automated clinical chemistry analyzer with biochemistry and ISE testing, flexible scalability and high sample throughput.",
    uk: "Автоматизований біохімічний аналізатор із тестуванням ISE, гнучким масштабуванням і високою пропускною здатністю зразків.",
  },
  // Колишнє місце в меню: group "equipment", section "biochemistry".
  catalog: { group: "biochemistry", section: "equipment" },
});
