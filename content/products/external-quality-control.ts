import { defineProduct } from "../define.ts";

// Source: https://www.bio-rad.com/en-us/category/external-quality-assurance-services-eqas?ID=4971a64c-8419-44bd-a17a-bd18a308f0d9
export default defineProduct({
  slug: "external-quality-control",
  brand: "bio-rad",
  navLabel: {
    en: "EQAS programs",
    uk: "Програми EQAS",
  },
  itemType: {
    en: "External quality assessment",
    uk: "Зовнішній контроль якості",
  },
  keySpec: {
    en: "18 programs",
    uk: "18 програм",
  },
  description: {
    en: "EQAS is Bio-Rad external quality assessment: 18 programs, monthly samples and comparison with other laboratories. Participation from Ukraine through LabWell.",
    uk: "EQAS — програми зовнішнього контролю якості Bio-Rad: 18 напрямів, щомісячні зразки, порівняння з іншими лабораторіями. Участь для лабораторій України — LabWell.",
  },
  catalog: { group: "quality-control", section: "external" },
});
