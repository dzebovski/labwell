import { defineBrandPage } from "../define.ts";

// Brand overview page: no slug, served at /brands/{brand}; its texts are in {brand}/{uk,en}.json.
export default defineBrandPage({
  brand: "bio-rad",
  navLabel: {
    en: "Bio-Rad",
    uk: "Bio-Rad",
  },
  seoTitle: {
    en: "Bio-Rad: instruments, reagents and quality controls",
    uk: "Bio-Rad: обладнання, реагенти й контролі якості",
  },
  description: {
    en: "LabWell is an official distributor of Bio-Rad in Ukraine: D-10 and D-100 systems, immunohematology equipment and reagents, quality controls and Unity software.",
    uk: "LabWell — офіційний дистриб'ютор Bio-Rad в Україні: системи D-10 і D-100, обладнання й реагенти для імуногематології, контролі якості та програми Unity.",
  },
  sourceUrl: "https://www.bio-rad.com/en-uk/p/cd",
});
