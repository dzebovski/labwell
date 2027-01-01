import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { HomePage } from "@/components/home-page/home-page";
import { JsonLdScripts } from "@/components/product-page/blocks/json-ld";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { SITE_URL } from "@/lib/site-config";
import { getHomeMetadata, getHomeModel } from "@/lib/site-content/home-page";
import { buildPageJsonLd } from "@/lib/site-content/jsonld";
import { organizationId } from "@/lib/site-content/jsonld-site";

type HomePageProps = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: HomePageProps): Promise<Metadata> {
  const { locale } = await params;
  return isLocale(locale) ? getHomeMetadata(locale) : {};
}

export default async function Page({ params }: HomePageProps) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dictionary = await getDictionary(locale);
  const texts = dictionary.homePage;
  const model = await getHomeModel(locale);

  return (
    <>
      <HomePage
        model={model}
        labels={{
          consult: texts.consult,
          official: texts.official,
          brandsHeading: texts.brandsHeading,
          heroPhotos: texts.heroPhotos,
        }}
        productLabels={{ ...dictionary.productPage, breadcrumbs: dictionary.accessibility.breadcrumbs }}
      />
      <JsonLdScripts data={buildPageJsonLd({
        siteUrl: SITE_URL,
        locale,
        path: "/",
        name: model.h1,
        description: model.seo.description,
        about: { "@id": organizationId(SITE_URL) },
      })} />
    </>
  );
}
