import type { CSSProperties, ReactNode } from "react";

import Image from "next/image";

import { Breadcrumbs, type CrumbLabels } from "@/components/patterns/breadcrumbs";
import { LabLink } from "@/components/ui/lab-link";
import { keepModelNames } from "@/components/ui/section";
import shared from "@/components/ui/shared.module.css";
import { brands } from "@/content/brands";
import type { Trail } from "@/lib/breadcrumbs";
import type { LinkModel } from "@/lib/site-content/model";

import styles from "./hero-shell.module.css";

type HeroShellProps = {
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
  /** The right column, complete with its own frame. */
  media: ReactNode;
  /** Width of the right column on wide screens, as a CSS length; 48.5% by default. */
  mediaWidth?: string;
  labels: CrumbLabels;
};

/**
 * Breadcrumbs and first screen. Template T puts the product photo in `media`;
 * G, C1 and C2 put photo tiles, a collage or the figures of the menu there.
 */
export function HeroShell(props: HeroShellProps) {
  const { brand, facts = [], primaryCta, secondaryCta } = props;
  const logo = brands.find((entry) => entry.name === brand)?.logo;

  return (
    <section className={styles.hero} aria-labelledby="product-title">
      <Breadcrumbs trail={props.trail} labels={props.labels} />

      <div
        className={styles.heroGrid}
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
            <span className={shared.eyebrow}>{props.eyebrow}</span>
          </div>

          <div className={styles.titleGroup}>
            <h1 id="product-title" className={styles.h1}>
              {keepModelNames(`${props.h1Accent ?? ""}${props.h1Rest}`)}
            </h1>
            <p className={shared.lead}>{props.lead}</p>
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

/** The white frame of the right column when it holds one photo. */
export function HeroPhotoFrame({ children }: { children: ReactNode }) {
  return <div className={styles.heroMedia}>{children}</div>;
}
