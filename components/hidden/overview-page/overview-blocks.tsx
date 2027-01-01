import type { CSSProperties } from "react";

import { ArrowUpRight } from "lucide-react";
import Link from "next/link";

import { HeroShell } from "@/components/blocks/hero-shell";
import type { CrumbLabels } from "@/components/patterns/breadcrumbs";
import { EyebrowHead } from "@/components/ui/eyebrow-head";
import { Photo } from "@/components/ui/photo";
import { Section } from "@/components/ui/section";
import shared from "@/components/ui/shared.module.css";
import type { ModelCardModel, OverviewPageModel, RelatedWideModel } from "@/lib/site-content/overview-model";

import styles from "./overview-page.module.css";

/** C2.1: breadcrumbs, H1, intro and the photos of the models side by side. */
export function OverviewHero({
  page,
  labels,
}: {
  page: OverviewPageModel;
  labels: CrumbLabels;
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
      primaryCta={hero.primaryCta}
      labels={labels}
      media={
        <ul className={styles.lineup} style={{ "--count": hero.tiles.length } as CSSProperties}>
          {hero.tiles.map((tile) => (
            <li key={tile.title} className={styles.lineupItem}>
              <Photo src={tile.imageSrc} alt={tile.imageAlt} sizes="(min-width: 64rem) 9rem, 22vw" firstScreen />
            </li>
          ))}
        </ul>
      }
    />
  );
}

function ModelCard({ model }: { model: ModelCardModel }) {
  const body = (
    <>
      <span className={styles.modelPhoto}>
        <Photo src={model.imageSrc} alt={model.imageAlt} sizes="(min-width: 64rem) 20vw, 50vw" decorative />
      </span>
      <span className={styles.modelBody}>
        <span className={shared.eyebrow}>{model.eyebrow}</span>
        <span className={styles.modelTitle}>
          {model.title}
          {model.href ? <ArrowUpRight size={18} aria-hidden="true" /> : null}
        </span>
        <span className={styles.modelText}>{model.text}</span>
      </span>
    </>
  );
  return model.href ? (
    <Link href={model.href} className={styles.modelCard}>
      {body}
    </Link>
  ) : (
    <div className={styles.modelCard}>{body}</div>
  );
}

function RelatedWide({ item }: { item: RelatedWideModel }) {
  const body = (
    <>
      {item.bigNumber ? (
        <span className={styles.wideNumber}>
          <span className={styles.wideNumberValue}>{item.bigNumber.value}</span>
          <span className={styles.wideNumberLabel}>{item.bigNumber.label}</span>
        </span>
      ) : item.imageSrc ? (
        <span className={styles.widePhoto}>
          <Photo src={item.imageSrc} alt={item.imageAlt ?? item.title} sizes="(min-width: 64rem) 12rem, 40vw" decorative />
        </span>
      ) : null}
      <span className={styles.wideCopy}>
        <span className={shared.eyebrow}>{item.eyebrow}</span>
        <span className={styles.wideTitle}>{item.title}</span>
        <span className={styles.wideText}>{item.text}</span>
      </span>
      {item.href ? <ArrowUpRight className={styles.wideArrow} size={22} aria-hidden="true" /> : null}
    </>
  );
  return item.href ? (
    <Link href={item.href} className={styles.wide} data-has-media={item.bigNumber || item.imageSrc ? "true" : undefined}>
      {body}
    </Link>
  ) : (
    <div className={styles.wide} data-has-media={item.bigNumber || item.imageSrc ? "true" : undefined}>
      {body}
    </div>
  );
}

/** C2.3: model cards, then the M Series and test menu cards. */
export function ModelCards({ cards }: { cards: NonNullable<OverviewPageModel["cards"]> }) {
  return (
    <Section id="models" labelledBy="models-title">
      <EyebrowHead id="models-title" eyebrow={cards.eyebrow} title={cards.h2} />
      <ul className={styles.modelGrid} style={{ "--count": cards.models.length } as CSSProperties}>
        {cards.models.map((model) => (
          <li key={model.productSlug}>
            <ModelCard model={model} />
          </li>
        ))}
      </ul>
      {cards.related.length ? (
        <ul className={styles.wideGrid}>
          {cards.related.map((item) => (
            <li key={item.title}>
              <RelatedWide item={item} />
            </li>
          ))}
        </ul>
      ) : null}
    </Section>
  );
}
