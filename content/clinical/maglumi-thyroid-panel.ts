// ПРИХОВАНО: видалити після затвердження сайту (перемикач — content/hidden.ts)
import { defineClinicalPage } from "../define.ts";

// Source: https://www.snibe.com/en/product/CLIA_menu/
export default defineClinicalPage({
  slug: "maglumi-thyroid-panel",
  brand: "snibe",
  navLabel: {
    en: "MAGLUMI Thyroid Panel",
    uk: "Тиреоїдна панель MAGLUMI",
  },
  description: {
    en: "Explore thyroid function assays in Snibe’s MAGLUMI CLIA test menu.",
    uk: "Ознайомтеся з тестами для оцінювання функції щитоподібної залози в меню CLIA-тестів MAGLUMI від Snibe.",
  },
  clinical: { direction: "thyroid-function" },
});
