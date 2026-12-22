// ПРИХОВАНО: видалити після затвердження сайту (перемикач — content/hidden.ts)
import { defineProduct } from "../define.ts";

export default defineProduct({
  slug: "variant-ii-turbo",
  brand: "bio-rad",
  navLabel: {
    en: "VARIANT II TURBO",
    uk: "VARIANT II TURBO",
  },
  itemType: {
    en: "Hemoglobin testing system",
    uk: "Система визначення гемоглобіну",
  },
  seoTitle: {
    en: "VARIANT II TURBO Hemoglobin Testing System | Bio-Rad",
    uk: "VARIANT II TURBO Система визначення гемоглобіну | Bio-Rad",
  },
  description: {
    en: "Automated HPLC system for high-volume HbA1c testing with integrated data management.",
    uk: "Автоматизована система ВЕРХ для великого обсягу досліджень HbA1c з інтегрованим керуванням даними.",
  },
  sourceUrl: "https://www.bio-rad.com/en-uk/product/variant-ii-turbo-hemoglobin-testing-system?ID=41158308-b08b-4921-af0d-465d46b3f1b5",
  // Колишнє місце в меню: group "equipment", section "hba1c"; клінічні напрямки: direction "diabetes-and-metabolism", section "hba1c-analyzers".
  catalog: { group: "diabetes", section: "variant" },
});
