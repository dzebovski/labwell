// ПРИХОВАНО: видалити після затвердження сайту (перемикач — content/hidden.ts)
import { defineProduct } from "../define.ts";

// Source: https://www.bio-rad.com/en-uk/product/ih-1000-system?ID=M0FPV8IVK
export default defineProduct({
  slug: "ih-1000",
  brand: "bio-rad",
  navLabel: {
    en: "IH-1000",
    uk: "IH-1000",
  },
  itemType: {
    en: "Immunohematology system",
    uk: "Імуногематологічна система",
  },
  description: {
    en: "Fully automated gel-card system for blood group serology, with continuous loading of samples and reagents.",
    uk: "Повністю автоматизована система з гелевими картками для серологічних досліджень груп крові з безперервним завантаженням зразків і реагентів.",
  },
  // Колишнє місце в меню: group "equipment", section "blood-group"; клінічні напрямки: direction "blood-banks".
  catalog: { group: "immunohematology", section: "equipment" },
});
