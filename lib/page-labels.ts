import type { getDictionary } from "@/i18n/dictionaries";

type Dictionary = Awaited<ReturnType<typeof getDictionary>>;

/** The texts of the breadcrumbs. They go to the browser, so only these and not the whole dictionary. */
export function crumbLabels(dictionary: Dictionary) {
  const { home, showHidden, up } = dictionary.productPage;
  return { breadcrumbs: dictionary.accessibility.breadcrumbs, home, showHidden, up };
}

/** The texts of the blocks in `components/blocks` and of the product, group and overview pages. */
export function pageLabels(dictionary: Dictionary) {
  return { ...dictionary.productPage, crumbs: crumbLabels(dictionary) };
}
