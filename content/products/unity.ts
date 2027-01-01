import { defineProduct } from "../define.ts";

// Source: https://www.qcnet.com/unity
export default defineProduct({
  slug: "unity",
  brand: "bio-rad",
  navLabel: {
    en: "Unity",
    uk: "Unity",
  },
  itemType: {
    en: "Quality control software",
    uk: "Програмне забезпечення для контролю якості",
  },
  keySpec: {
    en: "SPC and peer reports",
    uk: "SPC і peer-звіти",
  },
  description: {
    en: "Unity is Bio-Rad software for internal quality control data: Unity Real Time for statistical control, trends and peer reports. Selection by LabWell.",
    uk: "Unity — програми Bio-Rad для даних внутрішнього контролю якості: Unity Real Time для статистичного контролю, трендів і peer-звітів. Підбір — LabWell.",
  },
  catalog: { group: "quality-control", section: "software" },
});
