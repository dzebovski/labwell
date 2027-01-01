import type { CSSProperties } from "react";

import { ChevronDown } from "lucide-react";
import Link from "next/link";

import { HeroPhotoFrame, HeroShell } from "@/components/blocks/hero-shell";
import type { CrumbLabels } from "@/components/patterns/breadcrumbs";
import { Photo } from "@/components/ui/photo";
import type { GroupPageModel } from "@/lib/site-content/group-model";

import styles from "./group-hero.module.css";

/** First screen of a group: links to its products or lines, and their photos. */
export function GroupHero({ page, labels }: { page: GroupPageModel; labels: CrumbLabels }) {
  const { hero } = page;
  const { media } = hero;

  return (
    <HeroShell
      trail={page.trail}
      brand={hero.brand}
      eyebrow={hero.eyebrow}
      h1Accent={hero.h1Accent}
      h1Rest={hero.h1Rest}
      lead={hero.lead}
      primaryCta={hero.primaryCta}
      secondaryCta={hero.secondaryCta}
      labels={labels}
      extra={
        hero.chips ? (
          <div className={styles.chips}>
            {hero.chips.label ? <span id="chips-label" className={styles.chipsLabel}>{hero.chips.label}</span> : null}
            <ul className={styles.chipList} aria-labelledby={hero.chips.label ? "chips-label" : undefined}>
              {hero.chips.items.map((chip) => (
                <li key={chip.href}>
                  <Link href={chip.href} className={styles.chip}>
                    {chip.title}
                    <ChevronDown size={14} aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ) : null
      }
      media={
        media.type === "tiles" ? (
          <ul className={styles.tiles} style={{ "--count": media.items.length } as CSSProperties}>
            {media.items.map((tile) => (
              <li key={tile.href}>
                <Link href={tile.href} className={styles.tile}>
                  <span className={styles.tilePhoto}>
                    <Photo src={tile.imageSrc} alt={tile.imageAlt} sizes="(min-width: 64rem) 14rem, 45vw" firstScreen decorative />
                  </span>
                  <span className={styles.tileName}>{tile.title}</span>
                </Link>
              </li>
            ))}
          </ul>
        ) : media.type === "collage" ? (
          <div className={styles.collage} role="img" aria-label={media.alt} style={{ "--count": media.items.length } as CSSProperties}>
            {media.items.map((tile) => (
              <span key={tile.href} className={styles.collagePhoto}>
                <Photo src={tile.imageSrc} alt={tile.imageAlt} sizes="(min-width: 64rem) 12rem, 30vw" firstScreen decorative />
              </span>
            ))}
          </div>
        ) : (
          <HeroPhotoFrame>
            <Photo alt={media.alt} sizes="100vw" />
          </HeroPhotoFrame>
        )
      }
    />
  );
}
