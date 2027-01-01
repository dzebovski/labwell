// ПРИХОВАНО: видалити після затвердження сайту (перемикач — content/hidden.ts)
import { defineProduct } from "../define.ts";

export default defineProduct({
  slug: "variant-nbs-newborn-screening-system",
  brand: "bio-rad",
  navLabel: {
    en: "VARIANT nbs",
    uk: "VARIANT nbs",
  },
  itemType: {
    en: "Newborn screening system",
    uk: "Система неонатального скринінгу",
  },
  description: {
    en: "VARIANT nbs is a Bio-Rad HPLC system for newborn hemoglobinopathy screening: up to 1,128 samples per run. Supply and maintenance in Ukraine by LabWell.",
    uk: "VARIANT nbs — ВЕРХ-система Bio-Rad для скринінгу гемоглобінопатій новонароджених: до 1 128 зразків за запуск. Постачання й обслуговування — LabWell.",
  },
  // Колишнє місце в меню: group "equipment", section "hba1c".
  catalog: { group: "diabetes", section: "variant" },
});
