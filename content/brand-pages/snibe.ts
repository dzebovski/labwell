import { defineBrandPage } from "../define.ts";

// Brand overview page: no slug, served at /brands/{brand}; its texts are in {brand}/{uk,en}.json.
export default defineBrandPage({
  brand: "snibe",
  navLabel: {
    en: "Snibe",
    uk: "Snibe",
  },
  seoTitle: {
    en: "Snibe: MAGLUMI and Biossays analyzers, test menus",
    uk: "Snibe: аналізатори MAGLUMI і Biossays та меню тестів",
  },
  description: {
    en: "LabWell is an official distributor of Snibe in Ukraine: MAGLUMI immunoassay analyzers, Biossays chemistry analyzers and test menus. Selection and supply.",
    uk: "LabWell — офіційний дистриб'ютор Snibe в Україні: аналізатори MAGLUMI для імуноаналізу, Biossays для біохімії та меню тестів. Підбір і постачання.",
  },
  sourceUrl: "https://www.snibe.com/en/about/",
});
