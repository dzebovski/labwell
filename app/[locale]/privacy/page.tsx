import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { crumbLabels } from "@/lib/page-labels";
import { JsonLdScripts } from "@/components/ui/json-ld";
import shared from "@/components/ui/shared.module.css";
import { PrivacySections } from "@/components/static-page/privacy-sections";
import { StaticPageHeading } from "@/components/static-page/static-page-heading";
import { company } from "@/content/company";
import { getStaticTrail, trailCrumbs } from "@/lib/breadcrumbs";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { loadPrivacyPageAllLocales, loadShared } from "@/lib/site-content/load";
import { contentMetadata } from "@/lib/site-content/metadata";
import { buildPageJsonLd } from "@/lib/site-content/jsonld";
import { publishable } from "@/lib/site-content/placeholders";
import { SITE_URL } from "@/lib/site-config";

type PrivacyPageProps = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: PrivacyPageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const content = loadPrivacyPageAllLocales()[locale === "uk" ? 0 : 1];
  return contentMetadata(content.seo, "/privacy", locale);
}

export default async function PrivacyPage({ params }: PrivacyPageProps) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dictionary = await getDictionary(locale);
  const content = loadPrivacyPageAllLocales()[locale === "uk" ? 0 : 1];
  const { contact } = loadShared(locale);
  const trail = getStaticTrail(dictionary.pages.privacy, locale);

  return (
    <main className={shared.page}>
      <JsonLdScripts data={buildPageJsonLd({
        siteUrl: SITE_URL,
        locale,
        path: "/privacy",
        name: content.h1,
        description: content.seo.description,
        breadcrumbs: trailCrumbs(trail),
      })} />
      <StaticPageHeading trail={trail} labels={crumbLabels(dictionary)} title={content.h1} lead={content.lead} note={content.effective} />
      <PrivacySections
        content={content}
        contact={{
          email: publishable(contact.email),
          phone: publishable(contact.phone),
          address: `${company.legalName[locale]}, ${company.address[locale]}`,
        }}
      />
    </main>
  );
}
