// ПРИХОВАНО: видалити після затвердження сайту (перемикач — content/hidden.ts)
import { defineClinicalPage } from "../define.ts";

// Source: https://www.snibe.com/en/product/CLIA_menu/
export default defineClinicalPage({
  slug: "oncopanel-maglumi-oncomarkers",
  brand: "snibe",
  navLabel: {
    en: "Oncopanel MAGLUMI (Oncomarkers)",
    uk: "Онкопанель MAGLUMI (Онкомаркери)",
  },
  description: {
    en: "Explore tumor marker immunoassays in the MAGLUMI test menu for oncology laboratory workflows.",
    uk: "Ознайомтеся з імуноаналізами онкомаркерів у меню тестів MAGLUMI для робочих процесів онкологічної лабораторії.",
  },
  clinical: { direction: "oncology" },
});
