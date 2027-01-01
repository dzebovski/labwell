/**
 * schema.org nodes that are the same on the whole site: LabWell (Organization), the WebSite, the two
 * manufacturers and the MAGLUMI series. The layout prints the first two on every page; the page graphs
 * (`jsonld.ts`) refer to them by `@id`.
 *
 * An `@id` never contains the language, so the Ukrainian and the English page describe one entity.
 */
import { brands, type BrandId } from "../../content/brands.ts";
import { company } from "../../content/company.ts";
import type { LocalizedText } from "../../content/define.ts";
import { categories } from "../catalog.ts";
import { withLocale } from "../locale-routing.ts";
import { phoneDigits } from "../phone.ts";
import { publishable } from "./placeholders.ts";

type Locale = "uk" | "en";

export type JsonLdNode = Record<string, unknown>;

export type CompanyContact = { phone?: string; email?: string };

export function organizationId(siteUrl: string): string {
  return `${siteUrl}/#organization`;
}

export function websiteId(siteUrl: string): string {
  return `${siteUrl}/#website`;
}

/** One script with every node of a graph. */
export function graphLd(nodes: JsonLdNode[]): JsonLdNode {
  return { "@context": "https://schema.org", "@graph": nodes };
}

export function countryLd(locale: Locale): JsonLdNode {
  return { "@type": "Country", name: company.country[locale] };
}

const catalogName: LocalizedText = { uk: "Продукція Snibe і Bio-Rad", en: "Snibe and Bio-Rad products" };

/**
 * The company. Phone and e-mail appear only when they are real (placeholders in brackets are dropped).
 * The brands are not in `brand`: schema.org means the brands an organization maintains, and LabWell distributes them.
 */
function organizationNode(siteUrl: string, locale: Locale, contact: CompanyContact): JsonLdNode {
  const phone = publishable(contact.phone);
  const email = publishable(contact.email);
  const postal = company.postalAddress;

  return {
    "@type": "Organization",
    "@id": organizationId(siteUrl),
    name: company.name,
    legalName: company.legalName[locale],
    // The legal name in the other language: both pages give the same two names.
    alternateName: company.legalName[locale === "uk" ? "en" : "uk"],
    // The root address only redirects to a language; the default-language home is the stable page.
    url: `${siteUrl}/uk`,
    logo: `${siteUrl}${company.logo.src}`,
    description: company.description[locale],
    ...(phone ? { telephone: phoneDigits(phone) } : {}),
    ...(email ? { email } : {}),
    address: {
      "@type": "PostalAddress",
      streetAddress: postal.streetAddress[locale],
      addressLocality: postal.addressLocality[locale],
      postalCode: postal.postalCode,
      addressCountry: postal.addressCountry,
    },
    areaServed: countryLd(locale),
    knowsAbout: categories.map(({ group }) => group.label[locale]),
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: catalogName[locale],
      itemListElement: brands.map((brand, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: brand.name,
        url: `${siteUrl}${withLocale(locale, `/brands/${brand.id}`)}`,
      })),
    },
    ...(company.sameAs.length ? { sameAs: [...company.sameAs] } : {}),
  };
}

/** One site in two languages. Google takes the site name from the root address, not from a language folder. */
function webSiteNode(siteUrl: string): JsonLdNode {
  return {
    "@type": "WebSite",
    "@id": websiteId(siteUrl),
    url: `${siteUrl}/`,
    name: company.name,
    alternateName: new URL(siteUrl).hostname,
    inLanguage: ["uk", "en"],
    publisher: { "@id": organizationId(siteUrl) },
  };
}

/** Structured data of the layout, on every page. */
export function buildSiteJsonLd(input: { siteUrl: string; locale: Locale; contact?: CompanyContact }): JsonLdNode[] {
  const { siteUrl, locale, contact = {} } = input;
  return [graphLd([organizationNode(siteUrl, locale, contact), webSiteNode(siteUrl)])];
}

const manufacturerSites: Record<BrandId, string> = {
  snibe: "https://www.snibe.com/en/",
  "bio-rad": "https://www.bio-rad.com/",
};

function brandByName(name: string) {
  const brand = brands.find((item) => item.name === name);
  if (!brand) throw new Error(`Structured data: unknown brand "${name}" (content/brands.ts)`);
  return brand;
}

export function brandNode(siteUrl: string, name: string): JsonLdNode {
  return { "@type": "Brand", "@id": `${siteUrl}/#brand-${brandByName(name).id}`, name };
}

export function manufacturerNode(siteUrl: string, name: string): JsonLdNode {
  const { id } = brandByName(name);
  return { "@type": "Organization", "@id": `${siteUrl}/#manufacturer-${id}`, name, url: manufacturerSites[id] };
}

/**
 * The MAGLUMI series, when the name of a product or a test menu contains it. The test menu belongs to the series:
 * the site never says which tests run on X3, X6 or X8, so the menu is linked here and not to a model.
 */
export function seriesNode(siteUrl: string, name: string): JsonLdNode | undefined {
  return /\bMAGLUMI\b/.test(name)
    ? { "@type": "ProductModel", "@id": `${siteUrl}/#series-maglumi`, name: "MAGLUMI" }
    : undefined;
}
