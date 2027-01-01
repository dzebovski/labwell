import Image from "next/image";

import { HeroPhotoFrame, HeroShell } from "@/components/blocks/hero-shell";
import type { CrumbLabels } from "@/components/patterns/breadcrumbs";
import { PhotoNeeded } from "@/components/ui/photo-needed";
import type { ProductPageModel } from "@/lib/site-content/model";
import { hasWideMargins } from "@/lib/wide-margin-photos";

import styles from "./hero.module.css";

export function Hero({ page, labels }: { page: ProductPageModel; labels: CrumbLabels }) {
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
        <HeroPhotoFrame>
          {hero.imageSrc ? (
            <Image
              src={hero.imageSrc}
              alt={hero.imageAlt}
              fill
              preload
              fetchPriority="high"
              sizes="(min-width: 64rem) 620px, 100vw"
              className={styles.heroPhoto}
              data-closer={hasWideMargins(hero.imageSrc) ? "true" : undefined}
            />
          ) : (
            <PhotoNeeded name={hero.imageAlt} />
          )}
        </HeroPhotoFrame>
      }
    />
  );
}
