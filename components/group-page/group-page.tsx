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
import type { GroupPageModel } from "@/lib/site-content/group-model";
import { buildGroupJsonLd } from "@/lib/site-content/jsonld-pages";

import { GroupHero } from "./group-hero";
import { GroupItems } from "./group-items";
import { GroupSections } from "./group-sections";

/** Group page, template G: several products on one page, each with an anchor. */
export async function GroupPage({ page, locale }: { page: GroupPageModel; locale: Locale }) {
  const labels = pageLabels(await getDictionary(locale));

  return (
    <main className={shared.page}>
      <JsonLdScripts data={buildGroupJsonLd({ page, locale, siteUrl: SITE_URL })} />
      <GroupHero page={page} labels={labels.crumbs} />
      {page.compare ? <CompareTable compare={page.compare} id={page.compare.id} labels={{ corner: labels.compareCorner }} /> : null}
      {page.sections ? <GroupSections sections={page.sections} /> : null}
      {page.items ? <GroupItems items={page.items} labels={labels} /> : null}
      {page.faq ? <Faq faq={page.faq} /> : null}
      {page.labwell ? <Labwell labwell={page.labwell} /> : null}
      {page.contact ? <Contact contact={page.contact} labels={labels} /> : null}
    </main>
  );
}
