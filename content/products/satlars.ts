// ПРИХОВАНО: видалити після затвердження сайту (перемикач — content/hidden.ts)
import { defineProduct } from "../define.ts";

// Source: https://www.snibe.com/en/product/Lab_Automation/570.html
export default defineProduct({
  slug: "satlars",
  brand: "snibe",
  navLabel: {
    en: "SATLARS",
    uk: "SATLARS",
  },
  itemType: {
    en: "Laboratory automation",
    uk: "Лабораторна автоматизація",
  },
  description: {
    en: "SATLARS — Snibe laboratory automation systems: T8, TCA with RFID tracking and the compact mini-T8 (2.2 m²). Selection and supply in Ukraine by LabWell.",
    uk: "SATLARS — системи автоматизації лабораторії Snibe: T8, TCA з RFID-відстеженням і компактна mini-T8 на 2,2 м². Підбір рішення й постачання в Україні — LabWell.",
  },
  // Колишнє місце в меню: group "equipment", section "automation".
  catalog: { group: "automation" },
});
