import { Suspense } from "react";

import { Contact } from "@/components/blocks/contact";
import { Faq } from "@/components/blocks/faq";
import { Labwell } from "@/components/blocks/labwell";
import { JsonLdScripts } from "@/components/ui/json-ld";
import shared from "@/components/ui/shared.module.css";
import type { Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { pageLabels } from "@/lib/page-labels";
import { SITE_URL } from "@/lib/site-config";
import { buildTestMenuJsonLd } from "@/lib/site-content/jsonld-pages";
import type { TestMenuPageModel } from "@/lib/site-content/menu-model";

import { TestMenu, TestMenuIndex } from "./test-menu";
import { TestMenuAnalyzers, TestMenuHero } from "./test-menu-parts";
import { TestMenuTarget } from "./test-menu-target";

/** Test menu (mockup V13-T1): the main figure, an index of the categories and every test in the server HTML. */
export async function TestMenuPage({ page, locale }: { page: TestMenuPageModel; locale: Locale }) {
  const dictionary = await getDictionary(locale);
  const labels = pageLabels(dictionary);

  return (
    <main className={shared.page}>
      <JsonLdScripts data={buildTestMenuJsonLd({ page, locale, siteUrl: SITE_URL })} />
      <TestMenuHero page={page} labels={labels.crumbs} />
      <TestMenuIndex groups={page.groups} title={dictionary.siteSearch.testCategories} />
      <TestMenu groups={page.groups} />
      <Suspense>
        <TestMenuTarget />
      </Suspense>
      {page.analyzers ? <TestMenuAnalyzers analyzers={page.analyzers} /> : null}
      {page.faq ? <Faq faq={page.faq} /> : null}
      {page.labwell ? <Labwell labwell={page.labwell} /> : null}
      {page.contact ? <Contact contact={page.contact} labels={labels} /> : null}
    </main>
  );
}
