// ПРИХОВАНО: видалити після затвердження сайту (перемикач — content/hidden.ts)
import { defineProduct } from "../define.ts";

// Source: https://www.bio-rad.com/en-uk/category/infectious-disease-testing?ID=NA00OK15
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
  description: {
    en: "Rapid confirmatory assay platform for HIV and HCV antibody testing, with automated result interpretation.",
    uk: "Платформа для швидких підтверджувальних досліджень антитіл до HIV і HCV з автоматизованою інтерпретацією результатів.",
  },
  // Колишнє місце в меню: group "equipment", section "autoimmune-infectious"; клінічні напрямки: direction "infectious-diseases".
  catalog: { group: "autoimmune-infectious" },
});
