import { defineProduct } from "../define.ts";

// Source: https://www.bio-rad.com/en-uk/category/quality-controls?ID=b11f022f-7ced-4bf0-aaaa-dcdc8affc787
export default defineProduct({
  slug: "molecular-controls",
  brand: "bio-rad",
  navLabel: {
    en: "Molecular controls",
    uk: "Контролі для молекулярних досліджень",
  },
  itemType: {
    en: "Quality controls",
    uk: "Контролі якості",
  },
  description: {
    en: "Exact Diagnostics molecular quality controls and verification panels from Bio-Rad for laboratory testing. LabWell is an official Bio-Rad distributor in Ukraine.",
    uk: "Молекулярні контролі й верифікаційні панелі Exact Diagnostics від Bio-Rad для лабораторних досліджень. Офіційний дистриб'ютор в Україні — LabWell.",
  },
  catalog: { group: "quality-control", section: "internal" },
});
