import { defineProduct } from "../define.ts";

// Source: https://www.bio-rad.com/category/instruments-for-id-system?ID=LO2Q1IFCN
export default defineProduct({
  slug: "immunohematology-reagents",
  brand: "bio-rad",
  navLabel: {
    en: "Immunohematology reagents",
    uk: "Реагенти для імуногематології",
  },
  itemType: {
    en: "Immunohematology reagents",
    uk: "Реагенти для імуногематології",
  },
  description: {
    en: "Bio-Rad immunohematology reagents for gel and tube testing: ID-Cards, test cells and supporting solutions. Selection and supply in Ukraine by LabWell.",
    uk: "Реагенти Bio-Rad для імуногематології: гелеве й пробіркове тестування, ID-карти, тест-клітини та розчини. Підбір і постачання в Україні — LabWell.",
  },
  catalog: { group: "immunohematology", section: "reagents" },
});
