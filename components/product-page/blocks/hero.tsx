import type { CSSProperties, ReactNode } from "react";

import Image from "next/image";
import { ImageIcon } from "lucide-react";

import { Breadcrumbs, type CrumbLabels } from "@/components/patterns/breadcrumbs";
import { LabLink } from "@/components/ui/primitives";
import type { Trail } from "@/lib/breadcrumbs";
import type { LinkModel, ProductPageModel } from "@/lib/site-content/model";

import styles from "../product-page.module.css";
import { hasWideMargins } from "./photo";
import { keepModelNames } from "./shared";

const logos: Record<string, { src: string; width: number; height: number }> = {
  "Bio-Rad": { src: "/bio-rad-logo 1.png", width: 133, height: 36 },
  Snibe: { src: "/snibe-logo-1.png", width: 113, height: 36 },
};

export type HeroShellProps = {
  trail: Trail;
  brand: string;
  eyebrow: string;
  h1Accent?: string;
  h1Rest: string;
  lead: string;
  facts?: Array<{ value: string; label: string }>;
  primaryCta?: LinkModel;
  secondaryCta?: LinkModel;
  /** Between the lead and the buttons (model chips on a series page). */
  extra?: ReactNode;
  /** The right column, complete with its own frame; without it the text takes the whole width. */
  media: ReactNode;
  /** Width of the right column on wide screens, as a CSS length; 48.5% by default. */
  mediaWidth?: string;
  alignEnd?: boolean;
  labels: CrumbLabels;
};

/**
 * Breadcrumbs and first screen. Template T puts the product photo in `media`;
 * G, C1 and C2 put photo tiles, a collage or the figures of the menu there.
 */
export function HeroShell(props: HeroShellProps) {
  const { brand, facts = [], primaryCta, secondaryCta } = props;
  const logo = logos[brand];

  return (
    <section className={styles.hero} aria-labelledby="product-title">
      <Breadcrumbs trail={props.trail} labels={props.labels} />

      <div
        className={styles.heroGrid}
        data-align={props.alignEnd ? "end" : undefined}
        data-single={props.media ? undefined : "true"}
        style={props.mediaWidth ? ({ "--hero-media": props.mediaWidth } as CSSProperties) : undefined}
      >
        <div className={styles.heroCopy}>
          <div className={styles.brandLine}>
            {logo ? (
              <>
                <Image
                  src={logo.src}
                  alt={brand}
                  width={logo.width}
                  height={logo.height}
                  className={styles.brandLogo}
                />
                <span className={styles.brandDivider} aria-hidden="true" />
              </>
            ) : (
              <strong>{brand}</strong>
            )}
            <span className={styles.eyebrow}>{props.eyebrow}</span>
          </div>

          <div className={styles.titleGroup}>
            <h1 id="product-title" className={styles.h1}>
              {props.h1Accent ? keepModelNames(props.h1Accent) : null}
              {props.h1Rest ? keepModelNames(props.h1Rest) : null}
            </h1>
            <p className={styles.lead}>{props.lead}</p>
          </div>

          {props.extra}

          {facts.length ? (
            <dl className={styles.facts} data-dense={facts.length > 3 ? "true" : undefined} style={{ "--count": facts.length } as CSSProperties}>
              {facts.map((fact) => (
                <div key={`${fact.value}-${fact.label}`} className={styles.fact}>
                  <dt className={styles.factLabel}>{fact.label}</dt>
                  <dd className={styles.factValue}>{fact.value}</dd>
                </div>
              ))}
            </dl>
          ) : null}

          {primaryCta || secondaryCta ? (
            <div className={styles.ctaRow}>
              {primaryCta ? (
                <LabLink href={primaryCta.href} variant="button-primary" size="lg">
                  {primaryCta.label}
                </LabLink>
              ) : null}
              {secondaryCta ? (
                <LabLink href={secondaryCta.href} variant="button-secondary" size="lg">
                  {secondaryCta.label}
                </LabLink>
              ) : null}
            </div>
          ) : null}
        </div>

        {props.media}
      </div>
    </section>
  );
}

export function Hero({
  page,
  labels,
}: {
  page: ProductPageModel;
  labels: CrumbLabels & { photoPlaceholder: string };
}) {
  const { hero } = page;

  return (
    <HeroShell
      trail={page.trail}
      brand={hero.brand}
      eyebrow={hero.eyebrow}
      h1Accent={hero.h1Accent}
      h1Rest={hero.h1Rest}
      lead={hero.lead}
      facts={hero.facts}
      primaryCta={hero.primaryCta}
      secondaryCta={hero.secondaryCta}
      labels={labels}
      media={
        <div className={styles.heroMedia}>
          {hero.imageSrc ? (
            <Image
              src={hero.imageSrc}
              alt={hero.imageAlt}
              fill
              priority
              sizes="(min-width: 64rem) 620px, 100vw"
              className={styles.heroPhoto}
              data-closer={hasWideMargins(hero.imageSrc) ? "true" : undefined}
            />
          ) : (
            <div className={styles.photoPlaceholder} role="img" aria-label={hero.imageAlt}>
              <ImageIcon size={40} strokeWidth={1.4} aria-hidden="true" />
              <span className={styles.photoPlaceholderTitle} aria-hidden="true">
                {labels.photoPlaceholder}
              </span>
              <span className={styles.photoPlaceholderAlt} aria-hidden="true">
                {hero.imageAlt}
              </span>
            </div>
          )}
        </div>
      }
    />
  );
}
