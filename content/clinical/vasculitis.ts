// ПРИХОВАНО: видалити після затвердження сайту (перемикач — content/hidden.ts)
import { defineClinicalPage } from "../define.ts";

// Source: https://www.bio-rad.com/en-uk/category/autoimmune-testing?ID=1a1ffd2e-c4cf-4752-83a8-4b93663b4a15
export default defineClinicalPage({
  slug: "vasculitis",
  brand: "bio-rad",
  navLabel: {
    en: "Vasculitis",
    uk: "Васкуліти",
  },
  description: {
    en: "Explore autoantibody testing options relevant to vasculitis investigations.",
    uk: "Ознайомтеся з варіантами дослідження автоантитіл, актуальними для діагностики васкулітів.",
  },
  clinical: { direction: "autoimmune-diseases" },
});
