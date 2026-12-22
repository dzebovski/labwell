import "server-only";

import type { Metadata } from "next";

import { getDictionary } from "../../i18n/dictionaries";
import type { Locale } from "../../i18n/config.ts";
import type { Category, ContentPage } from "../catalog.ts";
import { buildBrandPage, buildDirectionPage, type DirectionPageModel } from "./direction-model.ts";
import { createDirectionSources } from "./direction-sources.ts";
import { loadBrandPage, loadDirection, loadHome, loadShared } from "./load.ts";
import { contentMetadata } from "./metadata.ts";

/** Server-side entry points for the pages of the clinical directions and brands (template D). */

async function commonInput(locale: Locale) {
  const dictionary = await getDictionary(locale);
  const texts = dictionary.directionPage;
  return {
    locale,
    shared: loadShared(locale),
    contactText: loadHome(locale).contact.text,
    labels: {
      modelsInSeries: texts.modelsInSeries,
      contactH2: texts.contactHeading,
      faqH2: texts.faqHeading,
      askPrefill: dictionary.productPage.askPrefill,
    },
    sources: createDirectionSources(locale),
  };
}

export async function getDirectionPageModel(category: Category, locale: Locale): Promise<DirectionPageModel> {
  return buildDirectionPage({ ...(await commonInput(locale)), category, content: loadDirection(category.group.id, locale) });
}

export function getDirectionMetadata(category: Category, locale: Locale): Metadata {
  return contentMetadata(loadDirection(category.group.id, locale).seo, category.path, locale);
}

/** `page` is the entry of `/brands/{brand}`. */
export async function getBrandPageModel(page: ContentPage, locale: Locale): Promise<DirectionPageModel> {
  return buildBrandPage({ ...(await commonInput(locale)), page, content: loadBrandPage(page.brand.id, locale) });
}

export function getBrandMetadata(page: ContentPage, locale: Locale): Metadata {
  return contentMetadata(loadBrandPage(page.brand.id, locale).seo, page.path, locale);
}
