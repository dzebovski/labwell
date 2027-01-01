import Image from "next/image";

import { Breadcrumbs, type CrumbLabels } from "@/components/patterns/breadcrumbs";
import { LabLink } from "@/components/ui/lab-link";
import { brands } from "@/content/brands";
import type { TestMenuPageModel } from "@/lib/site-content/menu-model";

import styles from "./test-menu-page.module.css";

/** Breadcrumbs, the logo of the brand, H1 and the main figure of the menu (278 parameters). */
export function TestMenuHero({ page, labels }: { page: TestMenuPageModel; labels: CrumbLabels }) {
  const { hero } = page;
  const logo = brands.find((brand) => brand.name === hero.brand)?.logo;
  const figure = hero.stats[0];

  return (
    <section className={styles.hero} aria-labelledby="test-menu-title">
      <Breadcrumbs trail={page.trail} labels={labels} />
      <div className={styles.heroCopy}>
        {logo ? (
          <Image src={logo.src} alt={hero.brand} width={logo.width} height={logo.height} className={styles.logo} />
        ) : (
          <strong>{hero.brand}</strong>
        )}
        <h1 id="test-menu-title" className={styles.h1}>
          {page.name}
        </h1>
        <div className={styles.summary}>
          {figure ? (
            <p className={styles.figure}>
              <span className={styles.figureValue}>{figure.value}</span>{" "}
              <span className={styles.figureLabel}>{figure.label}</span>
            </p>
          ) : null}
          <p className={styles.lead}>{hero.lead}</p>
        </div>
      </div>
    </section>
  );
}

/** Analyzers that run the tests of the menu. Rendered only when the content confirms the link (`show: true`). */
export function TestMenuAnalyzers({ analyzers }: { analyzers: NonNullable<TestMenuPageModel["analyzers"]> }) {
  return (
    <section className={styles.analyzers} aria-labelledby="analyzers-title">
      <div className={styles.analyzersCopy}>
        <h2 id="analyzers-title" className={styles.indexTitle}>
          {analyzers.eyebrow}
        </h2>
        <p className={styles.analyzersText}>{analyzers.title}</p>
      </div>
      <ul className={styles.analyzersLinks}>
        {analyzers.links.map((link) => (
          <li key={link.href}>
            <LabLink href={link.href} variant="button-secondary" size="lg">
              {link.label}
            </LabLink>
          </li>
        ))}
      </ul>
    </section>
  );
}
