import { CompareTable } from "@/components/blocks/compare-table";
import { Contact } from "@/components/blocks/contact";
import { Faq } from "@/components/blocks/faq";
import { Labwell } from "@/components/blocks/labwell";
import { JsonLdScripts } from "@/components/ui/json-ld";
import shared from "@/components/ui/shared.module.css";
import type { Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { pageLabels } from "@/lib/page-labels";
import { SITE_URL } from "@/lib/site-config";
import { buildOverviewJsonLd } from "@/lib/site-content/jsonld-pages";
import type { OverviewPageModel } from "@/lib/site-content/overview-model";

import { ModelCards, OverviewHero } from "./overview-blocks";

// ПРИХОВАНО: видалити після затвердження сайту. The only overview left is /products/maglumi.
/** Series overview, template C2: comparison of the models and links to their pages. */
export async function OverviewPage({ page, locale }: { page: OverviewPageModel; locale: Locale }) {
  const labels = pageLabels(await getDictionary(locale));

  return (
    <main className={shared.page}>
      <JsonLdScripts data={buildOverviewJsonLd({ page, locale, siteUrl: SITE_URL })} />
      <OverviewHero page={page} labels={labels.crumbs} />
      {page.compare ? <CompareTable compare={page.compare} id="compare" labels={{ corner: labels.compareCorner }} /> : null}
      {page.cards ? <ModelCards cards={page.cards} /> : null}
      {page.faq ? <Faq faq={page.faq} /> : null}
      {page.labwell ? <Labwell labwell={page.labwell} /> : null}
      {page.contact ? <Contact contact={page.contact} labels={labels} /> : null}
    </main>
  );
}
