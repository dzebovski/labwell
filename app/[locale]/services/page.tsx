import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { crumbLabels } from "@/components/patterns/crumb-labels";
import { CallToAction } from "@/components/static-page/call-to-action";
import { StaticPageHeading } from "@/components/static-page/static-page-heading";
import { ServiceSections } from "@/components/static-page/service-sections";
import { Faq } from "@/components/product-page/blocks/faq";
import { JsonLdScripts } from "@/components/product-page/blocks/json-ld";
import productStyles from "@/components/product-page/product-page.module.css";
import { getStaticTrail, trailCrumbs } from "@/lib/breadcrumbs";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { loadServicesPageAllLocales } from "@/lib/site-content/load";
import { contentMetadata } from "@/lib/site-content/metadata";
import { buildServicesJsonLd } from "@/lib/site-content/jsonld-pages";
import { SITE_URL } from "@/lib/site-config";

type ServicesPageProps = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: ServicesPageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const content = loadServicesPageAllLocales()[locale === "uk" ? 0 : 1];
  return contentMetadata(content.seo, "/services", locale);
}

export default async function ServicesPage({ params }: ServicesPageProps) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dictionary = await getDictionary(locale);
  const content = loadServicesPageAllLocales()[locale === "uk" ? 0 : 1];
  const trail = getStaticTrail(dictionary.pages.services, locale);
  const faq = { h2: content.faq.title, items: content.faq.items.map((item) => ({ q: item.question, a: item.answer })) };

  return (
    <main className={productStyles.page}>
      <JsonLdScripts data={buildServicesJsonLd({ content, breadcrumbs: trailCrumbs(trail), locale, siteUrl: SITE_URL })} />
      <StaticPageHeading trail={trail} labels={crumbLabels(dictionary)} title={content.h1} lead={content.lead} />
      <ServiceSections items={content.services} />
      <Faq faq={faq} />
      <CallToAction contact={content.contact} locale={locale} />
    </main>
  );
}
