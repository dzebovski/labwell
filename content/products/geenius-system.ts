// ПРИХОВАНО: видалити після затвердження сайту (перемикач — content/hidden.ts)
import { defineProduct } from "../define.ts";

export default defineProduct({
  slug: "geenius-system",
  brand: "bio-rad",
  navLabel: {
    en: "Geenius System",
    uk: "Geenius System",
  },
  itemType: {
    en: "Confirmatory testing system",
    uk: "Система підтверджувального тестування",
  },
  seoTitle: {
    en: "Geenius Confirmatory Testing System | Bio-Rad",
    uk: "Geenius Система підтверджувального тестування | Bio-Rad",
  },
  description: {
    en: "Rapid confirmatory assay platform for HIV and HCV antibody testing, with automated result interpretation.",
    uk: "Платформа для швидких підтверджувальних досліджень антитіл до HIV і HCV з автоматизованою інтерпретацією результатів.",
  },
  todoNote: {
    en: "Infectious disease category source; choose the exact Geenius instrument and assay pages for the Labwell page.",
    uk: "Джерелом є категорія інфекційних захворювань; для сторінки Labwell оберіть точні сторінки приладу Geenius і відповідних тестів.",
  },
  sourceUrl: "https://www.bio-rad.com/en-uk/category/infectious-disease-testing?ID=NA00OK15",
  // Колишнє місце в меню: group "equipment", section "autoimmune-infectious"; клінічні напрямки: direction "infectious-diseases".
  catalog: { group: "autoimmune-infectious" },
});
