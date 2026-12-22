import { Breadcrumbs } from "@/components/patterns/breadcrumbs";
import styles from "@/components/labwell-ui.module.css";
import type { Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { crumbLabels } from "@/components/patterns/crumb-labels";
import { getPageTrail } from "@/lib/breadcrumbs";
import type { ContentPage } from "@/lib/catalog";

type ContentDetailPageProps = {
  locale: Locale;
  page: ContentPage;
};

/** Fallback for a restored page without a template of its own; no live page uses it. Editorial notes and source links stay in the code. */
export async function ContentDetailPage({ locale, page }: ContentDetailPageProps) {
  const dictionary = await getDictionary(locale);
  const trail = getPageTrail(page.path, locale)!;

  return (
    <main className={styles.pageMain}>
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
