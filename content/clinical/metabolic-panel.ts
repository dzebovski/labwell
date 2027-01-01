// ПРИХОВАНО: видалити після затвердження сайту (перемикач — content/hidden.ts)
import { defineClinicalPage } from "../define.ts";

// Source: https://www.snibe.com/en/product/biochemistry_menu/
export default defineClinicalPage({
  slug: "metabolic-panel",
  brand: "snibe",
  navLabel: {
    en: "Metabolic panel",
    uk: "Метаболічна панель",
  },
  description: {
    en: "Clinical chemistry and immunoassay options relevant to metabolic health testing.",
    uk: "Методи клінічної хімії та імуноаналізу, актуальні для дослідження метаболічного здоров'я.",
  },
  clinical: { direction: "diabetes-and-metabolism" },
});
