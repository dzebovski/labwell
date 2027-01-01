import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { BrandCards } from "@/components/home-page/brand-cards";
import { crumbLabels } from "@/components/patterns/crumb-labels";
import { PageHeading } from "@/components/patterns/page-heading";
import { JsonLdScripts } from "@/components/product-page/blocks/json-ld";
import styles from "@/components/labwell-ui.module.css";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { getRootTrail, trailCrumbs } from "@/lib/breadcrumbs";
import { createPageMetadata } from "@/lib/page-metadata";
import { SITE_URL } from "@/lib/site-config";
import { getHomeModel } from "@/lib/site-content/home-page";
import { buildCollectionJsonLd } from "@/lib/site-content/jsonld";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const { title, description } = (await getDictionary(locale)).metadata.brands;
  return createPageMetadata(locale, title, description, "/brands");
}

export default async function BrandsPage({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dictionary = await getDictionary(locale);

  const { brandCards } = await getHomeModel(locale);
  const trail = getRootTrail("brands", locale);

  return (
    <PageHeading trail={trail} crumbLabels={crumbLabels(dictionary)} title={dictionary.pages.brands}>
      <div className={styles.listing}>
        <BrandCards cards={brandCards} heading="h2" />
      </div>
      <JsonLdScripts data={buildCollectionJsonLd({
        siteUrl: SITE_URL,
        locale,
        path: "/brands",
        name: dictionary.pages.brands,
        description: dictionary.metadata.brands.description,
        breadcrumbs: trailCrumbs(trail),
        items: brandCards.map((card) => ({ name: card.brand.name, url: card.href })),
      })} />
    </PageHeading>
  );
}
