import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { crumbLabels } from "@/components/patterns/crumb-labels";
import {
  AboutApproach,
  AboutAreas,
  AboutClients,
  AboutFacts,
  AboutIntro,
  AboutTeamQuality,
  AboutWhy,
} from "@/components/static-page/about-sections";
import { CallToAction } from "@/components/static-page/call-to-action";
import { StaticPageHeading } from "@/components/static-page/static-page-heading";
import { JsonLdScripts } from "@/components/product-page/blocks/json-ld";
import productStyles from "@/components/product-page/product-page.module.css";
import { getStaticTrail, trailCrumbs } from "@/lib/breadcrumbs";
import { getCategory } from "@/lib/catalog";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { loadAboutPageAllLocales } from "@/lib/site-content/load";
import { contentMetadata } from "@/lib/site-content/metadata";
import { buildPageJsonLd } from "@/lib/site-content/jsonld";
import { organizationId } from "@/lib/site-content/jsonld-site";
import { withLocale } from "@/lib/locale-routing";
import { SITE_URL } from "@/lib/site-config";

type AboutPageProps = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: AboutPageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const content = loadAboutPageAllLocales()[locale === "uk" ? 0 : 1];
  return contentMetadata(content.seo, "/about", locale);
}

export default async function AboutPage({ params }: AboutPageProps) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dictionary = await getDictionary(locale);
  const content = loadAboutPageAllLocales()[locale === "uk" ? 0 : 1];
  const trail = getStaticTrail(dictionary.pages.about, locale);
  const areas = content.areas.items.map((item) => {
    const path = getCategory(item.id)?.path;
    return { ...item, href: path ? withLocale(locale, path) : undefined };
  });

  return (
    <main className={productStyles.page}>
      <JsonLdScripts data={buildPageJsonLd({
        siteUrl: SITE_URL,
        locale,
        path: "/about",
        type: "AboutPage",
        name: content.h1,
        description: content.seo.description,
        breadcrumbs: trailCrumbs(trail),
        mainEntity: { "@id": organizationId(SITE_URL) },
      })} />
      <StaticPageHeading trail={trail} labels={crumbLabels(dictionary)} title={content.h1} lead={content.lead} />
      <AboutFacts items={content.facts.items} />
      <AboutIntro intro={content.intro} audience={content.audience} />
      <AboutAreas areas={content.areas} items={areas} />
      <AboutApproach approach={content.approach} href={withLocale(locale, content.approach.link.href)} />
      <AboutTeamQuality team={content.team} quality={content.quality} />
      <AboutWhy why={content.why} />
      <AboutClients clients={content.clients} />
      <CallToAction contact={content.contact} locale={locale} />
    </main>
  );
}
