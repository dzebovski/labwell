import { Suspense } from "react";

import type { Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { buildTestMenuJsonLd } from "@/lib/site-content/jsonld-pages";
import type { TestMenuPageModel } from "@/lib/site-content/menu-model";
import { SITE_URL } from "@/lib/site-config";

import { Contact } from "./blocks/contact";
import { Faq } from "./blocks/faq";
import { JsonLdScripts } from "./blocks/json-ld";
import { Labwell } from "./blocks/labwell";
import { TestMenu, TestMenuIndex } from "./blocks/test-menu";
import { TestMenuAnalyzers, TestMenuHero } from "./blocks/test-menu-parts";
import { TestMenuTarget } from "./blocks/test-menu-target";
import styles from "./product-page.module.css";
import type { ProductPageLabels } from "./product-page";

/** Test menu (mockup V13-T1): the main figure, an index of the categories and every test in the server HTML. */
export async function TestMenuPage({
  page,
  locale,
  labels,
}: {
  page: TestMenuPageModel;
  locale: Locale;
  labels: ProductPageLabels;
}) {
  const { siteSearch } = await getDictionary(locale);
  return (
    <main className={styles.page}>
      <JsonLdScripts data={buildTestMenuJsonLd({ page, locale, siteUrl: SITE_URL })} />
      <TestMenuHero page={page} labels={labels} />
      <TestMenuIndex groups={page.groups} title={siteSearch.testCategories} />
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
