import Image from "next/image";

import { Breadcrumbs, type CrumbLabels } from "@/components/patterns/breadcrumbs";
import { LabLink } from "@/components/ui/primitives";
import { brands } from "@/content/brands";
import type { TestMenuPageModel } from "@/lib/site-content/menu-model";

import t from "../test-menu-page.module.css";

/** Breadcrumbs, the logo of the brand, H1 and the main figure of the menu (278 parameters). */
export function TestMenuHero({ page, labels }: { page: TestMenuPageModel; labels: CrumbLabels }) {
  const { hero } = page;
  const logo = brands.find((brand) => brand.name === hero.brand)?.logo;
  const figure = hero.stats[0];

  return (
    <section className={t.hero} aria-labelledby="test-menu-title">
      <Breadcrumbs trail={page.trail} labels={labels} />
      <div className={t.heroCopy}>
        {logo ? (
          <Image src={logo.src} alt={hero.brand} width={logo.width} height={logo.height} className={t.logo} />
        ) : (
          <strong>{hero.brand}</strong>
        )}
        <h1 id="test-menu-title" className={t.h1}>
          {page.name}
        </h1>
        <div className={t.summary}>
          {figure ? (
            <p className={t.figure}>
              <span className={t.figureValue}>{figure.value}</span>{" "}
              <span className={t.figureLabel}>{figure.label}</span>
            </p>
          ) : null}
          <p className={t.lead}>{hero.lead}</p>
        </div>
      </div>
    </section>
  );
}

/** Analyzers that run the tests of the menu. Rendered only when the content confirms the link (`show: true`). */
export function TestMenuAnalyzers({ analyzers }: { analyzers: NonNullable<TestMenuPageModel["analyzers"]> }) {
  return (
    <section className={t.analyzers} aria-labelledby="analyzers-title">
      <div className={t.analyzersCopy}>
        <h2 id="analyzers-title" className={t.indexTitle}>
          {analyzers.eyebrow}
        </h2>
        <p className={t.analyzersText}>{analyzers.title}</p>
      </div>
      <ul className={t.analyzersLinks}>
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
