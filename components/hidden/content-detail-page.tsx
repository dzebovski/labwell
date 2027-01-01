import { notFound } from "next/navigation";

import { Breadcrumbs } from "@/components/patterns/breadcrumbs";
import pageStyles from "@/components/patterns/page-heading.module.css";
import { getDictionary } from "@/i18n/dictionaries";
import { getPageTrail } from "@/lib/breadcrumbs";
import { requireRouteTarget } from "@/lib/content-route";
import { crumbLabels } from "@/lib/page-labels";

import styles from "./content-detail-page.module.css";

// ПРИХОВАНО: видалити після затвердження сайту.
/** Fallback for a restored page without a template of its own; no live page uses it. Editorial notes and source links stay in the code. */
export async function ContentDetailPage(props: { locale: string; path: string }) {
  const { locale, target } = requireRouteTarget(props.locale, props.path);
  if (target.type !== "page") notFound();
  const { page } = target;
  const dictionary = await getDictionary(locale);
  const trail = getPageTrail(page.path, locale)!;

  return (
    <main className={pageStyles.pageMain}>
      <article className={styles.contentDetail}>
        <Breadcrumbs trail={trail} labels={crumbLabels(dictionary)} />

        <div className={styles.contentDetailGrid}>
          <div className={styles.contentDetailCopy}>
            <p className={styles.contentDetailBrand}>{page.brand.name}</p>
            <h1 className={styles.contentDetailTitle}>{page.navLabel[locale]}</h1>
            {page.itemType ? <p className={styles.contentDetailType}>{page.itemType[locale]}</p> : null}
            <p className={styles.contentDetailDescription}>{page.description[locale]}</p>
          </div>

          <div className={styles.contentDetailSignal} aria-hidden="true">
            <span />
            <span />
            <span />
          </div>
        </div>
      </article>
    </main>
  );
}
