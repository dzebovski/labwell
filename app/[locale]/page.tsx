import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { HomePage } from "@/components/home-page/home-page";
import { JsonLdScripts } from "@/components/ui/json-ld";
import { isLocale } from "@/i18n/config";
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
  const model = await getHomeModel(locale);

  return (
    <>
      <HomePage model={model} locale={locale} />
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
