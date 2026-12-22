import { ImageIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { BrandLogo } from "@/components/direction-page/cards";
import { Contact } from "@/components/product-page/blocks/contact";
import { Labwell } from "@/components/product-page/blocks/labwell";
import { Section, SectionHead } from "@/components/product-page/blocks/shared";
import type { ProductPageLabels } from "@/components/product-page/product-page";
import productStyles from "@/components/product-page/product-page.module.css";
import { buttonClassName } from "@/components/ui/primitives";
import type { HomeModel } from "@/lib/site-content/home-model";

import { BrandCards } from "./brand-cards";
import styles from "./home-page.module.css";

export type HomePageLabels = {
  consult: string;
  official: string;
  brandsHeading: string;
  heroPhotos: string;
};

export function HomePage({
  model,
  labels,
  productLabels,
}: {
  model: HomeModel;
  labels: HomePageLabels;
  productLabels: ProductPageLabels;
}) {
  return (
    <main className={productStyles.page}>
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
              {labels.consult}
            </Link>
          </div>
          <div className={styles.official}>
            <span className={styles.officialLabel}>{labels.official}</span>
            {model.brands.map((brand) => (
              <BrandLogo key={brand.id} brand={brand} />
            ))}
          </div>
        </div>
        <div
          className={styles.heroMedia}
          data-count={model.photos.length}
          role={model.photos.length ? undefined : "img"}
          aria-label={model.photos.length ? undefined : labels.heroPhotos}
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
        <SectionHead id="home-brands-title" title={labels.brandsHeading} />
        <BrandCards cards={model.brandCards} />
      </Section>

      <Labwell labwell={model.labwell} />
      <Contact contact={model.contact} labels={productLabels} />
    </main>
  );
}
