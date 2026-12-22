import "server-only";

import type { Locale } from "../../i18n/config.ts";
import type { ContentPage } from "../catalog.ts";
import type { DirectionSources, PageDetails } from "./direction-model.ts";
import { hasTestMenuContent, loadGroup, loadProduct, loadTestMenu, productsRouteKind } from "./load.ts";
import { navPhoto } from "./nav-photo.ts";

/** Reads the content file behind a catalog page: its kind and key facts. */
export function createDirectionSources(locale: Locale): DirectionSources {
  return {
    photo: navPhoto,
    details(page: ContentPage): PageDetails | undefined {
      if (page.kind !== "product") return undefined;

      const menu = /^\/test-menus\/([^/]+)$/.exec(page.path)?.[1];
      if (menu) {
        if (!hasTestMenuContent(menu)) return undefined;
        const hero = loadTestMenu(menu, locale).C1_hero;
        return { kind: "test-menu", keyFacts: [], stat: hero.show ? hero.stats[0] : undefined };
      }

      switch (productsRouteKind(page.slug)) {
        case "product": {
          return { kind: "product", keyFacts: loadProduct(page.slug, locale).T2_hero.keyFacts };
        }
        case "group": {
          const hero = loadGroup(page.slug, locale).G1_hero;
          return {
            kind: "group",
            keyFacts: hero.keyFacts ?? [],
            modelCount: hero.models?.length,
          };
        }
        case "overview":
          return { kind: "overview", keyFacts: [] };
        default:
          return undefined;
      }
    },
  };
}
