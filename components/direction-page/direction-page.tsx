import { MessageSquare } from "lucide-react";
import Link from "next/link";

import { Contact } from "@/components/blocks/contact";
import { Faq } from "@/components/blocks/faq";
import { Labwell } from "@/components/blocks/labwell";
import { Breadcrumbs } from "@/components/patterns/breadcrumbs";
import { BrandLogo } from "@/components/ui/brand-logo";
import { JsonLdScripts } from "@/components/ui/json-ld";
import { keepModelNames, Section, SectionHead } from "@/components/ui/section";
import shared from "@/components/ui/shared.module.css";
import type { Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { pageLabels } from "@/lib/page-labels";
import { SITE_URL } from "@/lib/site-config";
import { gridColumns, type CardSection, type DirectionPageModel } from "@/lib/site-content/direction-model";
import { buildDirectionJsonLd } from "@/lib/site-content/jsonld-directions";

import { BannerView, PageTile, WideCard, type CardLabels } from "./cards";
import styles from "./direction-page.module.css";

type ListLabels = CardLabels & {
  /** Heading of pages that have no section. */
  listDirection: string;
};

/** One section of the direction: its heading and the cards of its pages. */
function CardList({ section, showBrand, labels }: { section: CardSection; showBrand: boolean; labels: ListLabels }) {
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

/** The page of a clinical direction or of a brand: its products, groups and test menus as cards. */
export async function DirectionPage({ page, locale }: { page: DirectionPageModel; locale: Locale }) {
  const dictionary = await getDictionary(locale);
  const texts = dictionary.directionPage;
  const labels = pageLabels(dictionary);
  // With one brand its logo above the heading is enough.
  const showBrand = page.brands.length > 1;
  const jsonLd = buildDirectionJsonLd({ page, locale, siteUrl: SITE_URL });

  return (
    <main className={shared.page}>
      <JsonLdScripts data={jsonLd} />
      <section className={styles.hero} aria-labelledby="direction-title">
        <Breadcrumbs trail={page.trail} labels={labels.crumbs} />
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
            {texts.consult}
          </Link>
        </div>
      </section>

      {page.sections.map((section) => (
        <CardList key={section.id} section={section} showBrand={showBrand} labels={texts} />
      ))}

      {page.faq ? <Faq faq={page.faq} /> : null}
      <Labwell labwell={page.labwell} />
      <Contact contact={page.contact} labels={labels} />
    </main>
  );
}
