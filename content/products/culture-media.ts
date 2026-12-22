// ПРИХОВАНО: видалити після затвердження сайту (перемикач — content/hidden.ts)
import { defineProduct } from "../define.ts";

export default defineProduct({
  slug: "culture-media",
  brand: "bio-rad",
  navLabel: {
    en: "Culture media",
    uk: "Живильні середовища",
  },
  itemType: {
    en: "Culture media",
    uk: "Живильні середовища",
  },
  seoTitle: {
    en: "Bio-Rad culture media for microbiology",
    uk: "Живильні середовища Bio-Rad для мікробіології",
  },
  description: {
    en: "Bio-Rad culture media: chromogenic UriSelect4 and Columbia Agar with sheep blood — ready 90 mm plates and dry media. Supplied in Ukraine by LabWell.",
    uk: "Живильні середовища Bio-Rad: хромогенне UriSelect4 і Columbia Agar з овечою кров’ю — готові чашки по 90 мм та сухі середовища. Постачання в Україні — LabWell.",
  },
  sourceUrl: "https://www.bio-rad.com/en-uk/category/microbiology-testing?ID=M4SXK915",
  // Колишнє місце в меню: group "reagents".
  catalog: { group: "reagents" },
});
