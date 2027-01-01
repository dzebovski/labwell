import { Contact } from "@/components/blocks/contact";
import { Faq } from "@/components/blocks/faq";
import { Labwell } from "@/components/blocks/labwell";
import { JsonLdScripts } from "@/components/ui/json-ld";
import shared from "@/components/ui/shared.module.css";
import type { Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { pageLabels } from "@/lib/page-labels";
import { SITE_URL } from "@/lib/site-config";
import { buildJsonLd } from "@/lib/site-content/jsonld";
import type { ProductPageModel } from "@/lib/site-content/model";

import { About } from "./about";
import { Benefits } from "./benefits";
import { Documents } from "./documents";
import { Hero } from "./hero";
import { ItemsTable } from "./items-table";
import { Related } from "./related";
import { Specs } from "./specs";
import { Storage } from "./storage";
import { TestMenuBanner } from "./test-menu-banner";

/** Product page, template T. Blocks without data are not in the model, so they are not rendered. */
export async function ProductPage({ page, locale }: { page: ProductPageModel; locale: Locale }) {
  const labels = pageLabels(await getDictionary(locale));

  return (
    <main className={shared.page}>
      <JsonLdScripts data={buildJsonLd({ page, locale, siteUrl: SITE_URL })} />
      <Hero page={page} labels={labels.crumbs} />
      {page.about ? <About about={page.about} /> : null}
      {page.specs ? <Specs specs={page.specs} labels={labels} /> : null}
      {page.benefits ? <Benefits benefits={page.benefits} /> : null}
      {page.testMenu ? <TestMenuBanner menu={page.testMenu} /> : null}
      {page.items ? <ItemsTable items={page.items} /> : null}
      {page.storage ? <Storage storage={page.storage} /> : null}
      {page.documents ? <Documents documents={page.documents} labels={labels} /> : null}
      {page.related ? <Related related={page.related} /> : null}
      {page.faq ? <Faq faq={page.faq} /> : null}
      {page.labwell ? <Labwell labwell={page.labwell} /> : null}
      {page.contact ? <Contact contact={page.contact} labels={labels} /> : null}
    </main>
  );
}
