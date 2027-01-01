import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ListingPage } from "@/components/patterns/listing-page";
import { JsonLdScripts } from "@/components/product-page/blocks/json-ld";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { getRootTrail, trailCrumbs } from "@/lib/breadcrumbs";
import { getListingBlocks } from "@/lib/catalog";
import { createPageMetadata } from "@/lib/page-metadata";
import { SITE_URL } from "@/lib/site-config";
import { buildCollectionJsonLd } from "@/lib/site-content/jsonld";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const { title, description } = (await getDictionary(locale)).metadata.clinicalDirections;
  return createPageMetadata(locale, title, description, "/clinical-directions");
}

export default async function ClinicalDirectionsPage({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dictionary = await getDictionary(locale);
  const title = dictionary.pages.clinicalDirections;
  const trail = getRootTrail("clinical", locale);
  const blocks = getListingBlocks(locale);

  return (
    <>
      <ListingPage locale={locale} title={title} trail={trail} blocks={blocks} />
      <JsonLdScripts data={buildCollectionJsonLd({
        siteUrl: SITE_URL,
        locale,
        path: "/clinical-directions",
        name: title,
        description: dictionary.metadata.clinicalDirections.description,
        breadcrumbs: trailCrumbs(trail),
        items: blocks.flatMap((block) => (block.title ? [{ name: block.title, url: block.href }] : [])),
      })} />
    </>
  );
}
