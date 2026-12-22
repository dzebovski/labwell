import type { LocalizedText } from "./define.ts";

/**
 * Menu structure "Clinical directions": direction (group) → section → pages.
 *
 * - `id` values are referenced from content files and must not change; labels can be edited freely.
 *   A group id is also a URL segment: /clinical-directions/{id}. Sections have no pages of their own.
 * - The order of groups and sections here is the order in the menu and on the direction page.
 * - A group or section without live pages is not shown anywhere, so the groups marked `hidden` below
 *   appear by themselves as soon as one of their pages is taken out of `content/hidden.ts`.
 */

export type TaxonomySection = Readonly<{
  id: string;
  label: LocalizedText;
  /** The menu lists the pages without this heading (the direction page still shows it). */
  unlabelledInMenu?: true;
}>;

export type TaxonomyGroup = Readonly<{
  id: string;
  label: LocalizedText;
  /** ПРИХОВАНО: видалити після затвердження сайту. Every page of the group is in `content/hidden.ts`. */
  hidden?: true;
  sections: readonly TaxonomySection[];
}>;

const equipment = { id: "equipment", label: { en: "Equipment", uk: "Обладнання" } } as const;
const testMenu = { id: "test-menu", label: { en: "Test menu", uk: "Меню тестів" } } as const;

export const directions = [
  {
    id: "immunoassay",
    label: { en: "Immunoassay", uk: "Імуноаналіз" },
    sections: [equipment, testMenu],
  },
  {
    id: "biochemistry",
    label: { en: "Biochemistry", uk: "Біохімія" },
    sections: [equipment, testMenu],
  },
  {
    id: "diabetes",
    label: { en: "Diabetes", uk: "Діабет" },
    sections: [
      { id: "d-10", label: { en: "D-10", uk: "D-10" }, unlabelledInMenu: true },
      { id: "d-100", label: { en: "D-100", uk: "D-100" }, unlabelledInMenu: true },
      // ПРИХОВАНО: видалити після затвердження сайту (усі сторінки розділу приховані).
      { id: "variant", label: { en: "VARIANT", uk: "VARIANT" }, unlabelledInMenu: true },
    ],
  },
  {
    id: "immunohematology",
    label: { en: "Immunohematology", uk: "Імуногематологія" },
    sections: [equipment, { id: "reagents", label: { en: "Reagents", uk: "Реагенти" } }],
  },
  {
    id: "quality-control",
    label: { en: "Quality control", uk: "Контроль якості" },
    sections: [
      { id: "internal", label: { en: "Internal quality control", uk: "Внутрішньолабораторний контроль" } },
      { id: "external", label: { en: "External quality assessment", uk: "Зовнішньолабораторний контроль" } },
      { id: "software", label: { en: "Software", uk: "Програмне забезпечення" } },
    ],
  },

  // ---- ПРИХОВАНО: видалити після затвердження сайту. Directions of hidden products. ----
  { id: "hemostasis", hidden: true, label: { en: "Hemostasis", uk: "Гемостаз" }, sections: [] },
  { id: "molecular", hidden: true, label: { en: "Molecular diagnostics", uk: "Молекулярна діагностика" }, sections: [] },
  { id: "automation", hidden: true, label: { en: "Laboratory automation", uk: "Автоматизація лабораторії" }, sections: [] },
  {
    id: "autoimmune-infectious",
    hidden: true,
    label: { en: "Autoimmune and infectious", uk: "Автоімунні та інфекційні" },
    sections: [],
  },
  { id: "reagents", hidden: true, label: { en: "Reagents and tests", uk: "Реагенти й тести" }, sections: [] },

  // ---- ПРИХОВАНО: видалити після затвердження сайту. Former directions: they hold the hidden clinical pages. ----
  {
    id: "diabetes-and-metabolism",
    hidden: true,
    label: { en: "Diabetes and metabolism", uk: "Діабет та метаболізм" },
    sections: [],
  },
  { id: "thyroid-function", hidden: true, label: { en: "Thyroid function", uk: "Функція щитоподібної залози" }, sections: [] },
  { id: "oncology", hidden: true, label: { en: "Oncology", uk: "Онкологія" }, sections: [] },
  { id: "infectious-diseases", hidden: true, label: { en: "Infectious diseases", uk: "Інфекційні захворювання" }, sections: [] },
  { id: "autoimmune-diseases", hidden: true, label: { en: "Autoimmune diseases", uk: "Аутоімунні захворювання" }, sections: [] },
  { id: "cardiology", hidden: true, label: { en: "Cardiology", uk: "Кардіологія" }, sections: [] },
] as const satisfies readonly TaxonomyGroup[];

type Order = {
  /** Position within the section. Defaults to 0; ties keep the order of content/index.ts. */
  order?: number;
};

type PlacementIn<Groups extends readonly TaxonomyGroup[], Key extends string> = {
  [G in Groups[number] as G["id"]]: { [K in Key]: G["id"] } & {
    section?: G["sections"][number]["id"];
  } & Order;
}[Groups[number]["id"]];

export type DirectionId = (typeof directions)[number]["id"];
export type CatalogPlacement = PlacementIn<typeof directions, "group">;
export type ClinicalPlacement = PlacementIn<typeof directions, "direction">;
