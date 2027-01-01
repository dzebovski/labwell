// ПРИХОВАНО: видалити після затвердження сайту (перемикач — content/hidden.ts)
import { defineClinicalPage } from "../define.ts";

// Source: https://www.snibe.com/en/product/CLIA_menu/
export default defineClinicalPage({
  slug: "maglumi-infection-panel",
  brand: "snibe",
  navLabel: {
    en: "MAGLUMI Infection Panel",
    uk: "Інфекційна панель MAGLUMI",
  },
  description: {
    en: "Explore infectious disease assays in Snibe’s MAGLUMI CLIA menu.",
    uk: "Ознайомтеся з тестами на інфекційні захворювання в меню CLIA-тестів MAGLUMI від Snibe.",
  },
  clinical: { direction: "infectious-diseases" },
});
