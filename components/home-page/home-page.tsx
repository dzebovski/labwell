import { ImageIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { BrandCards } from "@/components/blocks/brand-cards";
import { Contact } from "@/components/blocks/contact";
import { Labwell } from "@/components/blocks/labwell";
import { BrandLogo } from "@/components/ui/brand-logo";
import { buttonClassName } from "@/components/ui/button";
import { Section, SectionHead } from "@/components/ui/section";
import shared from "@/components/ui/shared.module.css";
import type { Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { pageLabels } from "@/lib/page-labels";
import type { HomeModel } from "@/lib/site-content/home-model";

import styles from "./home-page.module.css";

export async function HomePage({ model, locale }: { model: HomeModel; locale: Locale }) {
  const dictionary = await getDictionary(locale);
  const texts = dictionary.homePage;

  return (
    <main className={shared.page}>
      <section className={styles.hero} aria-labelledby="home-title">
        <div className={styles.heroCopy}>
          <h1 id="home-title" className={styles.h1}>
            {model.h1}
          </h1>
          <p className={styles.lead}>{model.lead}</p>
          <div className={styles.ctaRow}>
            <Link href={model.directions.href} className={buttonClassName({ size: "lg" })}>
              {model.directions.linkLabel}
            </Link>
            <Link href="#contact" className={buttonClassName({ variant: "secondary", size: "lg" })}>
              {texts.consult}
            </Link>
          </div>
          <div className={styles.official}>
            <span className={styles.officialLabel}>{texts.official}</span>
            {model.brands.map((brand) => (
              <BrandLogo key={brand.id} brand={brand} />
            ))}
          </div>
        </div>
        <div
          className={styles.heroMedia}
          data-count={model.photos.length}
          role={model.photos.length ? undefined : "img"}
          aria-label={model.photos.length ? undefined : texts.heroPhotos}
        >
          {model.photos.length ? (
            model.photos.map((photo, index) => (
              <span key={photo.src} className={styles.heroPhotoCell}>
                {/* The first screen: the two photos that are visible on a phone load right away. */}
                <Image
                  src={photo.src}
                  alt={photo.alt}
                  fill
                  sizes="(min-width: 64rem) 240px, 45vw"
                  className={styles.photo}
                  {...(index < 2 ? { loading: "eager", fetchPriority: "high" } : {})}
                />
              </span>
            ))
          ) : (
            <ImageIcon size={40} strokeWidth={1.4} aria-hidden="true" className={styles.heroEmpty} />
          )}
        </div>
      </section>

      <Section labelledBy="home-directions-title">
        <SectionHead id="home-directions-title" title={model.directions.title} />
        <ul className={styles.directions}>
          {model.directions.cards.map((card) => (
            <li key={card.id}>
              <Link href={card.href} className={styles.direction}>
                <span className={styles.directionPhoto}>
                  {card.photo ? (
                    <Image src={card.photo} alt="" fill sizes="(min-width: 80rem) 230px, (min-width: 48rem) 30vw, 96px" className={styles.photo} />
                  ) : (
                    <ImageIcon size={28} strokeWidth={1.4} aria-hidden="true" />
                  )}
                </span>
                <span className={styles.directionBody}>
                  <span className={styles.directionTitle}>{card.label}</span>
                  <span>{card.brands.map((brand) => brand.name).join(", ")}</span>
                  {card.summary ? <span className={styles.directionSummary}>{card.summary}</span> : null}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </Section>

      <Section labelledBy="home-brands-title">
        <SectionHead id="home-brands-title" title={texts.brandsHeading} />
        <BrandCards cards={model.brandCards} />
      </Section>

      <Labwell labwell={model.labwell} />
      <Contact contact={model.contact} labels={pageLabels(dictionary)} />
    </main>
  );
}
