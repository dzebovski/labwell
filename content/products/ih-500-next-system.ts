import { defineProduct } from "../define.ts";

// Source: https://www.bio-rad.com/en-uk/product/ih-500-next-system?ID=NPUFID15
export default defineProduct({
  slug: "ih-500-next-system",
  brand: "bio-rad",
  navLabel: {
    en: "IH-500 NEXT",
    uk: "IH-500 NEXT",
  },
  itemType: {
    en: "Blood typing system",
    uk: "Система визначення групи крові",
  },
  keySpec: {
    en: "Automated testing",
    uk: "Автоматичний аналіз",
  },
  description: {
    en: "Fully automated immunohematology system for blood grouping and compatibility testing.",
    uk: "Повністю автоматизована імуногематологічна система для визначення групи крові та проведення проб на сумісність.",
  },
  catalog: { group: "immunohematology", section: "equipment" },
});
