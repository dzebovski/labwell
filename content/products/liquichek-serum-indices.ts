import { defineProduct } from "../define.ts";

// Source: https://www.bio-rad.com/en-us/product/liquichek-serum-indices?ID=ODKBM515
export default defineProduct({
  slug: "liquichek-serum-indices",
  brand: "bio-rad",
  navLabel: {
    en: "Liquichek Serum Indices",
    uk: "Liquichek Serum Indices",
  },
  itemType: {
    en: "Serum indices control",
    uk: "Контроль сироваткових індексів",
  },
  description: {
    en: "Liquid control material for monitoring serum index measurements in clinical chemistry workflows.",
    uk: "Рідкий контрольний матеріал для моніторингу вимірювань сироваткових індексів у клініко-біохімічних дослідженнях.",
  },
  catalog: { group: "quality-control", section: "internal" },
});
