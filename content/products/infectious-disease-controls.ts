import { defineProduct } from "../define.ts";

// Source: https://www.bio-rad.com/en-uk/category/quality-controls?ID=b11f022f-7ced-4bf0-aaaa-dcdc8affc787
export default defineProduct({
  slug: "infectious-disease-controls",
  brand: "bio-rad",
  navLabel: {
    en: "Infectious Disease Controls",
    uk: "Контролі для інфекційних досліджень",
  },
  itemType: {
    en: "Infectious disease controls",
    uk: "Контролі для досліджень інфекційних захворювань",
  },
  description: {
    en: "Quality controls for laboratory infectious disease assays and serology workflows.",
    uk: "Контрольні матеріали для лабораторних досліджень інфекційних захворювань і серологічних процесів.",
  },
  catalog: { group: "quality-control", section: "internal" },
});
