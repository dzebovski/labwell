import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { Contact } from "@/components/blocks/contact";
import { ContactDetails } from "@/components/static-page/contact-details";
import { StaticPageHeading } from "@/components/static-page/static-page-heading";
import { JsonLdScripts } from "@/components/ui/json-ld";
import shared from "@/components/ui/shared.module.css";
import { getStaticTrail, trailCrumbs } from "@/lib/breadcrumbs";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { loadContactsPageAllLocales, loadShared } from "@/lib/site-content/load";
import { contentMetadata } from "@/lib/site-content/metadata";
import { buildContact } from "@/lib/site-content/model";
import { publishable } from "@/lib/site-content/placeholders";
import { buildPageJsonLd } from "@/lib/site-content/jsonld";
import { organizationId } from "@/lib/site-content/jsonld-site";
import { crumbLabels } from "@/lib/page-labels";
import { SITE_URL } from "@/lib/site-config";

type ContactsPageProps = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: ContactsPageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const content = loadContactsPageAllLocales()[locale === "uk" ? 0 : 1];
  return contentMetadata(content.seo, "/contacts", locale);
}

export default async function ContactsPage({ params }: ContactsPageProps) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dictionary = await getDictionary(locale);
  const content = loadContactsPageAllLocales()[locale === "uk" ? 0 : 1];
  const common = loadShared(locale);
  const trail = getStaticTrail(dictionary.pages.contacts, locale);
  const contact = buildContact({ show: true, h2: content.contact.title, text: content.contact.text }, common)!;
  // Details above already display the public contacts; the form panel contains only its copy.
  const formContact = { ...contact, phone: undefined, email: undefined };

  return (
    <main className={shared.page}>
      <JsonLdScripts data={buildPageJsonLd({
        siteUrl: SITE_URL,
        locale,
        path: "/contacts",
        type: "ContactPage",
        name: content.h1,
        description: content.seo.description,
        breadcrumbs: trailCrumbs(trail),
        mainEntity: { "@id": organizationId(SITE_URL) },
      })} />
      <StaticPageHeading trail={trail} labels={crumbLabels(dictionary)} title={content.h1} lead={content.lead} />
      <ContactDetails
        locale={locale}
        details={content.details}
        phone={publishable(common.contact.phone)}
        email={publishable(common.contact.email)}
        emailLabel={dictionary.productPage.email}
      />
      <Contact contact={formContact} labels={dictionary.productPage} />
    </main>
  );
}
