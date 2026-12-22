/**
 * What the home page renders. Texts come from `content/home/`, links and photos from the navigation
 * data (the same source as the header menu and the footer), so nothing here is typed in twice. Pure function.
 */
import type { Locale } from "../../i18n/config.ts";
import type { HeaderNavigationItem, NavigationDirection } from "../site-navigation.ts";
import type { CardBrand } from "./direction-model.ts";
import { buildContact, link, type ContactModel, type ProductPageModel } from "./model.ts";
import type { HomeContent } from "./schema-directions.ts";
import type { SharedContent } from "./schema.ts";

export type HomeBrandCard = {
  id: string;
  brand: CardBrand;
  description: string;
  href: string;
  linkLabel: string;
};

export type HomePhoto = { src: string; alt: string };

export type HomeModel = {
  seo: HomeContent["seo"];
  h1: string;
  lead: string;
  brands: CardBrand[];
  photos: HomePhoto[];
  directions: { title: string; href: string; linkLabel: string; cards: NavigationDirection[] };
  brandCards: HomeBrandCard[];
  labwell: NonNullable<ProductPageModel["labwell"]>;
  contact: ContactModel;
};

export type HomeLabels = {
  directionsH2: string;
  contactH2: string;
};

export function buildHome(input: {
  locale: Locale;
  content: HomeContent;
  shared: SharedContent;
  navItems: readonly HeaderNavigationItem[];
  labels: HomeLabels;
  photos: HomePhoto[];
}): HomeModel {
  const { locale, content, shared, navItems, labels } = input;

  const directions = navItems.find((item) => item.type === "mega" && item.panel === "directions");
  const brandsItem = navItems.find((item) => item.type === "mega" && item.panel === "brands");
  if (directions?.type !== "mega" || directions.panel !== "directions") throw new Error("Navigation has no clinical directions menu");
  if (brandsItem?.type !== "mega" || brandsItem.panel !== "brands") throw new Error("Navigation has no brands menu");

  const brandCards = brandsItem.brands.map((brand): HomeBrandCard => {
    const description = (content.brands as Record<string, { description: string } | undefined>)[brand.id]?.description;
    if (!description) throw new Error(`content/home/${locale}.json has no description for the brand "${brand.id}"`);
    return {
      id: brand.id,
      brand: { id: brand.id, name: brand.name, logo: brand.logo },
      description,
      href: brand.allHref,
      linkLabel: brand.allLabel,
    };
  });

  return {
    seo: content.seo,
    h1: content.hero.h1,
    lead: content.hero.lead,
    brands: brandCards.map((card) => card.brand),
    photos: input.photos,
    directions: {
      title: labels.directionsH2,
      href: directions.href,
      linkLabel: directions.label,
      cards: directions.directions,
    },
    brandCards,
    labwell: {
      h2: shared.labwell.h2,
      link: link(shared.labwell.link, locale),
      compact: false,
      items: content.services.items.map((item) => ({ icon: item.id, title: item.title, text: item.text })),
    },
    contact: buildContact({ show: true, h2: labels.contactH2, text: content.contact.text }, shared)!,
  };
}
