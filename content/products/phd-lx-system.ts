// ПРИХОВАНО: видалити після затвердження сайту (перемикач — content/hidden.ts)
import { defineProduct } from "../define.ts";

export default defineProduct({
  slug: "phd-lx-system",
  brand: "bio-rad",
  navLabel: {
    en: "PhD lx System",
    uk: "PhD lx System",
  },
  itemType: {
    en: "ELISA and IFA processor",
    uk: "Процесор для ІФА та імунофлуоресценції",
  },
  seoTitle: {
    en: "PhD lx System | Bio-Rad",
    uk: "PhD lx System | Bio-Rad",
  },
  description: {
    en: "Automated processor supporting immunofluorescence and enzyme immunoassay workflows for autoimmune and infectious disease testing.",
    uk: "Автоматизований процесор для виконання досліджень методом імунофлуоресценції та імуноферментного аналізу в діагностиці аутоімунних й інфекційних захворювань.",
  },
  sourceUrl: "https://www.bio-rad.com/en-uk/product/phd-lx-system?ID=M4HSAU15",
  // Колишнє місце в меню: group "equipment", section "autoimmune-infectious".
  catalog: { group: "autoimmune-infectious" },
});
