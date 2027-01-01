// ПРИХОВАНО: видалити після затвердження сайту (перемикач — content/hidden.ts)
import { defineClinicalPage } from "../define.ts";

// Source: https://www.bio-rad.com/en-uk/category/infectious-disease-testing?ID=NA00OK15
export default defineClinicalPage({
  slug: "bioplex-2200-infection-panels",
  brand: "bio-rad",
  navLabel: {
    en: "BioPlex 2200 Infection Panels",
    uk: "BioPlex 2200 Інфекційні панелі",
  },
  description: {
    en: "Multiplex infectious disease testing on the fully automated BioPlex 2200 platform.",
    uk: "Мультиплексні дослідження інфекційних захворювань на повністю автоматизованій платформі BioPlex 2200.",
  },
  clinical: { direction: "infectious-diseases" },
});
