/**
 * ПРИХОВАНО: видалити після затвердження сайту.
 *
 * The one switch for pages that are built but not part of the site the client approved. A page listed here
 * is absent from menus, listings, related cards, brand pages, search, the sitemap and llms.txt, and its
 * address answers a TEMPORARY redirect to `to`. All its files stay in the repository.
 *
 * To restore a page, remove its line (and restart `next dev`: redirects are read at start-up).
 * What to delete once the site is approved: docs/CLEANUP-BEFORE-HANDOVER.md.
 */
export type HiddenPage = {
  /** Live page that the address leads to meanwhile. */
  to: string;
  /** Why the page is hidden. */
  reason: string;
  /** Old anchor of this page → the live address that covers it now; other anchors lead to `to`. */
  anchors?: Readonly<Record<string, string>>;
};

export const hiddenPages: Readonly<Record<string, HiddenPage>> = {
  "/products/maglumi": { to: "/clinical-directions/immunoassay", reason: "огляд серії X; клієнт залишає X3, X6, X8" },
  "/products/maglumi-m-series": { to: "/clinical-directions/immunoassay", reason: "немає у списку клієнта" },
  "/products/maglumi-x10": { to: "/clinical-directions/immunoassay", reason: "немає у списку клієнта" },
  "/products/biossays-c10": { to: "/clinical-directions/biochemistry", reason: "замість неї клієнт просить C8" },
  "/products/biossays-e6-plus": { to: "/clinical-directions/biochemistry", reason: "немає у списку клієнта" },
  "/products/variant-ii": { to: "/clinical-directions/diabetes", reason: "клієнт залишає D-10 і D-100" },
  "/products/variant-ii-turbo": { to: "/clinical-directions/diabetes", reason: "клієнт залишає D-10 і D-100" },
  "/products/variant-nbs-newborn-screening-system": { to: "/clinical-directions/diabetes", reason: "клієнт залишає D-10 і D-100" },
  "/products/ih-1000": { to: "/clinical-directions/immunohematology", reason: "клієнт залишає IH-500 NEXT" },
  "/products/hemolumi-h6": { to: "/clinical-directions", reason: "напряму немає у списку клієнта" },
  "/products/molecision-mp": { to: "/clinical-directions", reason: "напряму немає у списку клієнта" },
  "/products/molecision-r8": { to: "/clinical-directions", reason: "напряму немає у списку клієнта" },
  "/products/molecision-s6": { to: "/clinical-directions", reason: "напряму немає у списку клієнта" },
  "/products/satlars": { to: "/clinical-directions", reason: "напряму немає у списку клієнта" },
  "/products/bioplex-2200-system": { to: "/clinical-directions", reason: "напряму немає у списку клієнта" },
  "/products/evolis-system": { to: "/clinical-directions", reason: "напряму немає у списку клієнта" },
  "/products/geenius-system": { to: "/clinical-directions", reason: "напряму немає у списку клієнта" },
  "/products/phd-lx-system": { to: "/clinical-directions", reason: "напряму немає у списку клієнта" },
  "/products/culture-media": { to: "/clinical-directions", reason: "напряму немає у списку клієнта" },
  "/products/bio-rad-software": {
    to: "/products/unity",
    reason: "замість неї сторінка Unity",
    anchors: {
      unityweb: "/products/unity#unityweb",
      "unity-real-time": "/products/unity#unity-real-time",
      "unity-next-peer-qc": "/products/unity#unity-next-peer-qc",
      bricare: "/clinical-directions/quality-control",
      "ih-com": "/clinical-directions/immunohematology",
    },
  },

  "/clinical-directions/diabetes-and-metabolism/metabolic-panel": { to: "/clinical-directions/diabetes", reason: "клієнт замінив клінічні сторінки п’ятьма напрямами" },
  "/clinical-directions/thyroid-function/maglumi-thyroid-panel": { to: "/clinical-directions/immunoassay", reason: "клієнт замінив клінічні сторінки п’ятьма напрямами" },
  "/clinical-directions/oncology/oncopanel-maglumi-oncomarkers": { to: "/clinical-directions/immunoassay", reason: "клієнт замінив клінічні сторінки п’ятьма напрямами" },
  "/clinical-directions/infectious-diseases/bioplex-2200-infection-panels": { to: "/clinical-directions", reason: "клієнт замінив клінічні сторінки п’ятьма напрямами" },
  "/clinical-directions/infectious-diseases/maglumi-infection-panel": { to: "/clinical-directions/immunoassay", reason: "клієнт замінив клінічні сторінки п’ятьма напрямами" },
  "/clinical-directions/autoimmune-diseases/systemic-autoimmune-tests": { to: "/clinical-directions", reason: "клієнт замінив клінічні сторінки п’ятьма напрямами" },
  "/clinical-directions/autoimmune-diseases/vasculitis": { to: "/clinical-directions", reason: "клієнт замінив клінічні сторінки п’ятьма напрямами" },
  "/clinical-directions/cardiology/maglumi-cardiac-markers": { to: "/clinical-directions/immunoassay", reason: "клієнт замінив клінічні сторінки п’ятьма напрямами" },

  "/brands/bio-rad/diabetes": { to: "/clinical-directions/diabetes", reason: "чернетка теми бренду; її продукти — на сторінці напряму" },
  "/brands/bio-rad/immunohematology": { to: "/clinical-directions/immunohematology", reason: "чернетка теми бренду; її продукти — на сторінці напряму" },
  "/brands/bio-rad/quality-control-qc": { to: "/clinical-directions/quality-control", reason: "чернетка теми бренду; її продукти — на сторінці напряму" },
  "/brands/snibe/maglumi-immunochemistry": { to: "/clinical-directions/immunoassay", reason: "чернетка теми бренду; її продукти — на сторінці напряму" },
  "/brands/snibe/biossays-biochemistry": { to: "/clinical-directions/biochemistry", reason: "чернетка теми бренду; її продукти — на сторінці напряму" },
  "/brands/bio-rad/autoimmunity": { to: "/brands/bio-rad", reason: "продукти теми приховані" },
  "/brands/snibe/satlars-automation": { to: "/brands/snibe", reason: "продукти теми приховані" },
  "/brands/snibe/molecision-molecular-diagnostics": { to: "/brands/snibe", reason: "продукти теми приховані" },
};

/**
 * New pages whose texts (`content/products|groups/{slug}/{uk,en}.json`) are not written yet: not linked and not
 * public, without a redirect. Remove the line when the files are there; the list must be empty before the handover.
 */
export const awaitingContent: readonly string[] = [];

export function isHiddenPath(path: string): boolean {
  return Object.hasOwn(hiddenPages, path) || awaitingContent.includes(path);
}
