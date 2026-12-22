// ПРИХОВАНО: видалити після затвердження сайту (перемикач — content/hidden.ts)
import { defineProduct } from "../define.ts";

export default defineProduct({
  slug: "molecision-mp",
  brand: "snibe",
  navLabel: {
    en: "Molecision MP",
    uk: "Molecision MP",
  },
  itemType: {
    en: "Nucleic acid extraction systems",
    uk: "Системи виділення нуклеїнових кислот",
  },
  seoTitle: {
    en: "Molecision MP — nucleic acid extraction by Snibe",
    uk: "Molecision MP — виділення нуклеїнових кислот",
  },
  description: {
    en: "Molecision MP — Snibe automated nucleic acid extraction systems: MP-32 processes up to 32 samples per run, MP-96 up to 96. Supplied in Ukraine by LabWell.",
    uk: "Molecision MP — автоматичні системи Snibe для виділення нуклеїнових кислот: MP-32 обробляє до 32 зразків за цикл, MP-96 — до 96. Постачання в Україні — LabWell.",
  },
  sourceUrl: "https://www.snibe.com/en/product/Molecular/539.html",
  // Колишнє місце в меню: group "equipment", section "molecular".
  catalog: { group: "molecular" },
});
