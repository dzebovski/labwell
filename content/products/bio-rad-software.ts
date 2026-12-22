// ПРИХОВАНО: видалити після затвердження сайту (перемикач — content/hidden.ts)
import { defineProduct } from "../define.ts";

export default defineProduct({
  slug: "bio-rad-software",
  brand: "bio-rad",
  navLabel: {
    en: "Bio-Rad software",
    uk: "Програмне забезпечення Bio-Rad",
  },
  itemType: {
    en: "Software",
    uk: "Програмне забезпечення",
  },
  seoTitle: {
    en: "Bio-Rad software for laboratories",
    uk: "Програмне забезпечення Bio-Rad для лабораторій",
  },
  description: {
    en: "Bio-Rad software: Unity for quality control, IH-Com for immunohematology and BRiCare for remote instrument monitoring. Selection in Ukraine — LabWell.",
    uk: "Програмне забезпечення Bio-Rad: Unity для контролю якості, IH-Com для імуногематології й BRiCare для віддаленого моніторингу приладів. Підбір — LabWell.",
  },
  sourceUrl: "https://www.bio-rad.com/en-uk/category/software-data-analysis?ID=MZQ28F15",
  // Колишнє місце в меню: group "qc-software", section "software".
  catalog: { group: "quality-control", section: "software" },
});
