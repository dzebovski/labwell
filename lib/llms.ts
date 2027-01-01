/**
 * /llms.txt (llmstxt.org): a plain-text map of the site for language models — who the company is, how to reach it
 * and which pages exist, with a one-line description of each. Both languages in one file, one after the other.
 * Built from `content/`, so it lists exactly the pages that have content and never a hidden page or a redirected address.
 */
import { company } from "../content/company.ts";
import { locales, type Locale } from "../i18n/config.ts";
import { categories, listPages } from "./catalog.ts";
import { isRedirectedPath } from "./legacy-redirects.ts";
import { withLocale } from "./locale-routing.ts";
import {
  hasDirectionContent,
  listGroupSlugs,
  listOverviewSlugs,
  listProductSlugs,
  listTestMenuSlugs,
  loadAboutPage,
  loadBrandPage,
  loadContactsPage,
  loadDirection,
  loadGroup,
  loadOverview,
  loadProduct,
  loadServicesPage,
  loadShared,
  loadTestMenu,
} from "./site-content/load.ts";
import { publishable } from "./site-content/placeholders.ts";

type Entry = { title: string; description: string; path: string };
type Section = { title: string; text?: string; entries: Entry[] };

const texts = {
  uk: {
    intro: "Сайт двомовний: українська версія — /uk, англійська — /en. Кожна сторінка існує в обох мовах.",
    company: "Компанія (українська)",
    brands: "Бренди (українська)",
    directions: "Клінічні напрямки (українська)",
    products: "Продукти (українська)",
    groups: "Групи продукції (українська)",
    testMenus: "Меню тестів (українська)",
    phone: "Телефон",
  },
  en: {
    intro: "The site is bilingual: Ukrainian pages are under /uk, English pages under /en. Every page exists in both languages.",
    company: "Company (English)",
    brands: "Brands (English)",
    directions: "Clinical directions (English)",
    products: "Products (English)",
    groups: "Product groups (English)",
    testMenus: "Test menus (English)",
    phone: "Phone",
  },
} satisfies Record<Locale, Record<string, string>>;

/** `seo.title` ends with the site name ("… | LabWell"); a link text does not need it. */
function linkTitle(title: string): string {
  return title.replace(/\s*\|\s*LabWell\s*$/i, "").trim();
}

function oneLine(text: string): string {
  return text.replace(/\s+/g, " ").trim();
}

function entry(path: string, { seo }: { seo: { title: string; description: string } }): Entry {
  return { path, title: linkTitle(seo.title), description: oneLine(seo.description) };
}

/** Legal name, address, phone and e-mail, as in the footer of every page. */
function companyDetails(locale: Locale): string {
  const { contact } = loadShared(locale);
  const phone = publishable(contact.phone);
  const email = publishable(contact.email);
  return [
    `${company.legalName[locale]}, ${company.address[locale]}.`,
    ...(phone ? [`${texts[locale].phone}: ${phone}.`] : []),
    ...(email ? [`E-mail: ${email}`] : []),
  ].join(" ");
}

function sections(locale: Locale): Section[] {
  const titles = texts[locale];
  return [
    {
      title: titles.company,
      text: companyDetails(locale),
      entries: [
        entry("/about", loadAboutPage(locale)),
        entry("/services", loadServicesPage(locale)),
        entry("/contacts", loadContactsPage(locale)),
      ],
    },
    {
      title: titles.brands,
      entries: listPages("brand")
        .filter((page) => !page.slug)
        .map((page) => entry(page.path, loadBrandPage(page.brand.id, locale))),
    },
    {
      title: titles.directions,
      entries: categories
        .filter(({ group }) => hasDirectionContent(group.id))
        .map(({ group, path }) => entry(path, loadDirection(group.id, locale))),
    },
    { title: titles.products, entries: listProductSlugs().map((slug) => entry(`/products/${slug}`, loadProduct(slug, locale))) },
    {
      title: titles.groups,
      entries: [
        ...listOverviewSlugs().map((slug) => entry(`/products/${slug}`, loadOverview(slug, locale))),
        ...listGroupSlugs().map((slug) => entry(`/products/${slug}`, loadGroup(slug, locale))),
      ],
    },
    {
      title: titles.testMenus,
      entries: listTestMenuSlugs().map((slug) => entry(`/test-menus/${slug}`, loadTestMenu(slug, locale))),
    },
  ];
}

function sectionLines(siteUrl: string, locale: Locale, { title, text, entries }: Section): string[] {
  const live = entries.filter(({ path }) => !isRedirectedPath(path));
  if (live.length === 0) return [];
  return [
    `## ${title}`,
    "",
    ...(text ? [text, ""] : []),
    ...live.map((item) => `- [${item.title}](${siteUrl}${withLocale(locale, item.path)}): ${item.description}`),
    "",
  ];
}

export function buildLlmsTxt(siteUrl: string): string {
  const lines = [
    `# ${company.name}`,
    "",
    ...locales.map((locale) => `> ${company.description[locale]}`),
    "",
    ...locales.flatMap((locale) => [texts[locale].intro, ""]),
    ...locales.flatMap((locale) => sections(locale).flatMap((section) => sectionLines(siteUrl, locale, section))),
  ];

  return `${lines.join("\n").trimEnd()}\n`;
}
