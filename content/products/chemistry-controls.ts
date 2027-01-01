import { defineProduct } from "../define.ts";

// Source: https://www.bio-rad.com/en-uk/category/quality-controls?ID=b11f022f-7ced-4bf0-aaaa-dcdc8affc787
export default defineProduct({
  slug: "chemistry-controls",
  brand: "bio-rad",
  navLabel: {
    en: "Chemistry controls",
    uk: "Контролі для біохімії",
  },
  itemType: {
    en: "Quality controls",
    uk: "Контролі якості",
  },
  description: {
    en: "Bio-Rad chemistry controls for precision monitoring in serum and urine testing. Liquid Liquichek and lyophilized Lyphochek controls supplied by LabWell.",
    uk: "Біохімічні контролі Bio-Rad для моніторингу прецизійності досліджень сироватки й сечі. Рідкі Liquichek і ліофілізовані Lyphochek — LabWell в Україні.",
  },
  catalog: { group: "quality-control", section: "internal" },
});
