import { defineProduct } from "../define.ts";

// Source: https://www.bio-rad.com/en-uk/category/quality-controls?ID=b11f022f-7ced-4bf0-aaaa-dcdc8affc787
export default defineProduct({
  slug: "immunoassay-controls",
  brand: "bio-rad",
  navLabel: {
    en: "Immunoassay Controls",
    uk: "Контролі для імуноаналізу",
  },
  itemType: {
    en: "Immunoassay quality controls",
    uk: "Контролі якості для імуноаналізу",
  },
  description: {
    en: "Independent controls for monitoring the analytical performance of immunoassay testing.",
    uk: "Незалежні контрольні матеріали для моніторингу аналітичних характеристик імуноаналітичних досліджень.",
  },
  catalog: { group: "quality-control", section: "internal" },
});
