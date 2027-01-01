import { defineProduct } from "../define.ts";

// Source: https://www.qcnet.com/quality-controls/inteliq
export default defineProduct({
  slug: "inteliq",
  brand: "bio-rad",
  navLabel: {
    en: "InteliQ",
    uk: "InteliQ",
  },
  itemType: {
    en: "Quality controls",
    uk: "Контролі якості",
  },
  description: {
    en: "Ready-to-use barcoded independent quality controls for chemistry and immunoassay laboratory platforms.",
    uk: "Готові до використання незалежні штрихкодовані контрольні матеріали для біохімічних та імуноаналітичних лабораторних платформ.",
  },
  catalog: { group: "quality-control", section: "internal" },
});
