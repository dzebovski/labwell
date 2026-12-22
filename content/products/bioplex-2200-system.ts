// ПРИХОВАНО: видалити після затвердження сайту (перемикач — content/hidden.ts)
import { defineProduct } from "../define.ts";

export default defineProduct({
  slug: "bioplex-2200-system",
  brand: "bio-rad",
  navLabel: {
    en: "BioPlex 2200 System",
    uk: "BioPlex 2200 System",
  },
  itemType: {
    en: "Multiplex system",
    uk: "Мультиплексна система",
  },
  seoTitle: {
    en: "BioPlex 2200 Multiplex System | Bio-Rad",
    uk: "BioPlex 2200 Мультиплексна система | Bio-Rad",
  },
  description: {
    en: "Fully automated random-access multiplex platform for autoimmune and infectious disease assays.",
    uk: "Повністю автоматизована мультиплексна платформа з довільним доступом для досліджень аутоімунних та інфекційних захворювань.",
  },
  todoNote: {
    en: "Linked Bio-Rad page uses a US locale; confirm UK assay availability.",
    uk: "Пов’язана сторінка Bio-Rad має локаль US; підтвердьте доступність тестів у Великій Британії.",
  },
  sourceUrl: "https://www.bio-rad.com/en-us/product/bioplex-2200-system?ID=179032f7-5b80-4a4d-a5c9-9218a62c6eb3",
  // Колишнє місце в меню: group "equipment", section "autoimmune-infectious"; клінічні напрямки: direction "autoimmune-diseases", order 1.
  catalog: { group: "autoimmune-infectious" },
});
