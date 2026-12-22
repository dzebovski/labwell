import { MessageSquare } from "lucide-react";
import Link from "next/link";

import { Breadcrumbs, type CrumbLabels } from "@/components/patterns/breadcrumbs";
import { Contact } from "@/components/product-page/blocks/contact";
import { Faq } from "@/components/product-page/blocks/faq";
import { JsonLdScripts } from "@/components/product-page/blocks/json-ld";
import { Labwell } from "@/components/product-page/blocks/labwell";
import { keepModelNames, Section, SectionHead } from "@/components/product-page/blocks/shared";
import type { ProductPageLabels } from "@/components/product-page/product-page";
import productStyles from "@/components/product-page/product-page.module.css";
import type { Locale } from "@/i18n/config";
import { gridColumns, type CardSection, type DirectionPageModel } from "@/lib/site-content/direction-model";
import { buildDirectionJsonLd } from "@/lib/site-content/jsonld-directions";
import { SITE_URL } from "@/lib/site-config";

import { BannerView, BrandLogo, PageTile, WideCard, type CardLabels } from "./cards";
import styles from "./direction-page.module.css";

export type DirectionPageLabels = CardLabels & {
  consult: string;
  /** Heading of pages that have no section. */
  listDirection: string;
};

type Props = {
  page: DirectionPageModel;
  locale: Locale;
  labels: DirectionPageLabels;
  crumbs: CrumbLabels;
  /** Labels of the contact form and the sections shared with the product pages. */
  productLabels: ProductPageLabels;
};

/** One section of the direction: its heading and the cards of its pages. */
function CardList({ section, showBrand, labels }: { section: CardSection; showBrand: boolean; labels: DirectionPageLabels }) {
  const titleId = `direction-${section.id}-title`;
  return (
    <Section labelledBy={titleId}>
      <SectionHead id={titleId} title={section.title ?? labels.listDirection} />
      <div className={styles.list}>
        {section.tiles.length ? (
          <ul className={styles.tiles} data-cols={gridColumns(section.tiles.length)}>
            {section.tiles.map((card) => (
              <li key={card.path}>
                <PageTile card={card} media={section.media} showBrand={showBrand} labels={labels} />
              </li>
            ))}
          </ul>
        ) : null}
        {section.wide.length ? (
          <ul className={styles.wides}>
            {section.wide.map((card) => (
              <li key={card.path}>
                <WideCard card={card} showBrand={showBrand} />
              </li>
            ))}
          </ul>
        ) : null}
        {section.banners.length ? (
          <ul className={styles.banners} data-count={section.banners.length}>
            {section.banners.map((banner) => (
              <li key={banner.path}>
                <BannerView banner={banner} labels={labels} />
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </Section>
  );
}

export function DirectionPage({ page, locale, labels, crumbs, productLabels }: Props) {
  // With one brand its logo above the heading is enough.
  const showBrand = page.brands.length > 1;
  const jsonLd = buildDirectionJsonLd({ page, locale, siteUrl: SITE_URL });

  return (
    <main className={productStyles.page}>
      <JsonLdScripts data={jsonLd} />
      <section className={`${productStyles.card} ${styles.hero}`} aria-labelledby="direction-title">
        <Breadcrumbs trail={page.trail} labels={crumbs} />
        <div className={styles.heroGrid}>
          <div className={styles.heroCopy}>
            {page.brands.length ? (
              <div className={styles.heroLogos}>
                {page.brands.map((brand) => (
                  <BrandLogo key={brand.id} brand={brand} />
                ))}
              </div>
            ) : null}
            <h1 id="direction-title" className={styles.h1}>
              {keepModelNames(page.h1)}
            </h1>
            <p className={styles.lead}>{keepModelNames(page.lead)}</p>
          </div>
          <Link href="#contact" className={styles.cta}>
            <MessageSquare size={18} aria-hidden="true" />
            {labels.consult}
          </Link>
        </div>
      </section>

      {page.sections.map((section) => (
        <CardList key={section.id} section={section} showBrand={showBrand} labels={labels} />
      ))}

      {page.faq ? <Faq faq={page.faq} /> : null}
      <Labwell labwell={page.labwell} />
      <Contact contact={page.contact} labels={productLabels} />
    </main>
  );
}
