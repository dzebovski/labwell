// ПРИХОВАНО: видалити після затвердження сайту (перемикач — content/hidden.ts)
import { defineClinicalPage } from "../define.ts";

// Source: https://www.bio-rad.com/en-uk/category/autoimmune-testing?ID=1a1ffd2e-c4cf-4752-83a8-4b93663b4a15
export default defineClinicalPage({
  slug: "systemic-autoimmune-tests",
  brand: "bio-rad",
  navLabel: {
    en: "Systemic autoimmune tests",
    uk: "Системні аутоімунні тести",
  },
  description: {
    en: "Autoantibody testing solutions for systemic autoimmune diseases from Bio-Rad.",
    uk: "Рішення Bio-Rad для дослідження автоантитіл при системних аутоімунних захворюваннях.",
  },
  clinical: { direction: "autoimmune-diseases" },
});
