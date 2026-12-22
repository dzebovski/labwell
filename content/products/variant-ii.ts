// ПРИХОВАНО: видалити після затвердження сайту (перемикач — content/hidden.ts)
import { defineProduct } from "../define.ts";

export default defineProduct({
  slug: "variant-ii",
  brand: "bio-rad",
  navLabel: {
    en: "VARIANT II",
    uk: "VARIANT II",
  },
  itemType: {
    en: "Hemoglobin testing system",
    uk: "Система визначення гемоглобіну",
  },
  seoTitle: {
    en: "VARIANT II Hemoglobin Testing System | Bio-Rad",
    uk: "VARIANT II Система визначення гемоглобіну | Bio-Rad",
  },
  description: {
    en: "HPLC hemoglobin testing system for HbA2 and HbF analysis and investigation of abnormal hemoglobins.",
    uk: "Система ВЕРХ для аналізу гемоглобіну HbA2 і HbF та дослідження аномальних гемоглобінів.",
  },
  todoNote: {
    en: "Check whether this legacy model is available for new sales in the UK.",
    uk: "Перевірте, чи доступна ця застаріла модель для нових продажів у Великій Британії.",
  },
  sourceUrl: "https://www.bio-rad.com/en-us/category/variant-ii-hemoglobin-testing-solution?ID=b91663a4-2f82-44ee-98a6-9b50dbb7e359",
  // Колишнє місце в меню: group "equipment", section "hba1c"; клінічні напрямки: direction "diabetes-and-metabolism", section "hba1c-analyzers".
  catalog: { group: "diabetes", section: "variant" },
});
