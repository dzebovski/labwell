// ПРИХОВАНО: видалити після затвердження сайту (перемикач — content/hidden.ts)
import { defineClinicalPage } from "../define.ts";

// Source: https://www.snibe.com/en/product/CLIA_menu/
export default defineClinicalPage({
  slug: "maglumi-cardiac-markers",
  brand: "snibe",
  navLabel: {
    en: "MAGLUMI cardiac markers",
    uk: "Кардіомаркери MAGLUMI",
  },
  description: {
    en: "Cardiac biomarker assays available through Snibe’s MAGLUMI CLIA test menu.",
    uk: "Тести на кардіальні біомаркери, доступні в меню CLIA-тестів MAGLUMI від Snibe.",
  },
  clinical: { direction: "cardiology" },
});
