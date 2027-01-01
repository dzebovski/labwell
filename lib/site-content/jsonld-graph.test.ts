/** The structured data of every live page, as the layout and the page print it together. */
import assert from "node:assert/strict";
import test, { describe } from "node:test";

import { hiddenPages } from "../../content/hidden.ts";
import { categories, contentPages, getBrandPage } from "../catalog.ts";
import { buildBrandPage, buildDirectionPage } from "./direction-model.ts";
import { createDirectionSources } from "./direction-sources.ts";
import { buildDirectionJsonLd } from "./jsonld-directions.ts";
import { buildGroupJsonLd, buildServicesJsonLd, buildTestMenuJsonLd } from "./jsonld-pages.ts";
import { buildSiteJsonLd, organizationId, type JsonLdNode } from "./jsonld-site.ts";
import { buildJsonLd, buildPageJsonLd, serializeJsonLd } from "./jsonld.ts";
import { loadBrandPage, loadDirection, loadHome, loadServicesPage, loadShared, productsRouteKind } from "./load.ts";
import { getGroupPageModel, getTestMenuPageModel } from "./pages.ts";
import { getProductPageModel } from "./product-page.ts";

const siteUrl = "https://labwell.com.ua";
type Locale = "uk" | "en";

const labels = {
  modelsInSeries: { one: "{n}", few: "{n}", many: "{n}", other: "{n}" },
  contactH2: "Contact",
  faqH2: "FAQ",
  askPrefill: "{name}",
};

function directionInput(locale: Locale) {
  return { locale, shared: loadShared(locale), contactText: loadHome(locale).contact.text, labels, sources: createDirectionSources(locale) };
}

/** Path → the page's own graph. */
function pageGraphs(locale: Locale): Map<string, JsonLdNode[]> {
  const result = new Map<string, JsonLdNode[]>();
  for (const { kind, path, slug, brand } of contentPages) {
    if (kind === "brand") {
      const page = buildBrandPage({ ...directionInput(locale), page: getBrandPage(brand.id)!, content: loadBrandPage(brand.id, locale) });
      result.set(path, buildDirectionJsonLd({ page, locale, siteUrl }));
    } else if (path.startsWith("/test-menus/")) {
      result.set(path, buildTestMenuJsonLd({ page: getTestMenuPageModel(slug, locale), locale, siteUrl }));
    } else if (productsRouteKind(slug) === "group") {
      result.set(path, buildGroupJsonLd({ page: getGroupPageModel(slug, locale), locale, siteUrl }));
    } else {
      result.set(path, buildJsonLd({ page: getProductPageModel(slug, locale), locale, siteUrl }));
    }
  }
  for (const category of categories) {
    const page = buildDirectionPage({ ...directionInput(locale), category, content: loadDirection(category.group.id, locale) });
    result.set(category.path, buildDirectionJsonLd({ page, locale, siteUrl }));
  }
  const breadcrumbs = [{ label: "Home", href: `/${locale}` }, { label: "Page" }];
  result.set("/services", buildServicesJsonLd({ content: loadServicesPage(locale), breadcrumbs, locale, siteUrl }));
  result.set("/contacts", buildPageJsonLd({
    siteUrl, locale, path: "/contacts", type: "ContactPage", name: "Contacts", description: "Contacts", breadcrumbs,
    mainEntity: { "@id": organizationId(siteUrl) },
  }));
  return result;
}

const graphs = { uk: pageGraphs("uk"), en: pageGraphs("en") };

function scripts(path: string, locale: Locale): JsonLdNode[] {
  return [...graphs[locale].get(path)!, ...buildSiteJsonLd({ siteUrl, locale, contact: loadShared(locale).contact })];
}

/** Every object of the markup, nested ones included. */
function objects(value: unknown): JsonLdNode[] {
  if (Array.isArray(value)) return value.flatMap(objects);
  if (!value || typeof value !== "object") return [];
  return [value as JsonLdNode, ...Object.values(value).flatMap(objects)];
}

function find(path: string, locale: Locale, type: string) {
  return objects(scripts(path, locale)).find((node) => node["@type"] === type);
}

function forEveryPage(check: (path: string, locale: Locale, nodes: JsonLdNode[], text: string) => void) {
  for (const locale of ["uk", "en"] as const) {
    for (const path of graphs[locale].keys()) {
      const data = scripts(path, locale);
      check(path, locale, objects(data), JSON.stringify(data));
    }
  }
}

describe("every live page", () => {
  test("is covered: products, groups, test menus, brands, directions", () => {
    assert.ok(graphs.uk.size >= 30);
    assert.deepEqual([...graphs.uk.keys()], [...graphs.en.keys()]);
  });

  test("every @id that is used is described on the page, once", () => {
    forEveryPage((path, locale, nodes) => {
      const described = nodes.filter((node) => node["@id"] && node["@type"]).map((node) => node["@id"]);
      assert.equal(new Set(described).size, described.length, `${locale}${path}: an entity is described twice`);
      for (const node of nodes) {
        if (node["@id"]) assert.ok(described.includes(node["@id"]), `${locale}${path}: ${node["@id"]} is not described`);
      }
    });
  });

  test("every node of the graph is connected to the page", () => {
    forEveryPage((path, locale, nodes) => {
      const ids = new Set(nodes.filter((node) => Object.keys(node).length === 1).map((node) => node["@id"]));
      const page = nodes.find((node) => String(node["@id"]).endsWith("#webpage") && node.inLanguage)!;
      assert.equal(page.url, `${siteUrl}/${locale}${path}`);
      for (const node of scripts(path, locale).flatMap((script) => script["@graph"] as JsonLdNode[])) {
        assert.ok(node === page || ids.has(node["@id"]) || (node.isPartOf as JsonLdNode)?.["@id"] === page["@id"], `${path}: ${node["@id"]}`);
      }
    });
  });

  test("claims no price, offer, rating, availability or medical type", () => {
    forEveryPage((path, locale, nodes) => {
      for (const node of nodes) {
        assert.equal(/^(Offer|AggregateOffer|AggregateRating|Review|MedicalDevice)$/.test(String(node["@type"])), false, `${locale}${path}: ${node["@type"]}`);
        for (const key of ["offers", "price", "availability", "aggregateRating", "review", "sku", "gtin", "datePublished", "dateModified"]) {
          assert.equal(Object.hasOwn(node, key), false, `${locale}${path}: ${key}`);
        }
      }
    });
  });

  test("names no hidden page, no starred test and no editorial placeholder", () => {
    forEveryPage((path, locale, nodes, text) => {
      for (const hidden of Object.keys(hiddenPages)) {
        assert.equal(new RegExp(`${hidden}(?![\\w-])`).test(text), false, `${locale}${path}: ${hidden}`);
      }
      for (const value of nodes.flatMap((node) => Object.values(node))) {
        if (typeof value === "string") assert.equal(/^\*|\[[^\]]+\]/.test(value), false, `${locale}${path}: ${value}`);
      }
    });
  });

  test("has the same shape and the same language-free ids in both languages", () => {
    const shape = (value: unknown): unknown =>
      Array.isArray(value) ? value.map(shape)
      : value && typeof value === "object"
        ? Object.fromEntries(Object.entries(value).map(([key, item]) => [key, key === "@type" ? item : key === "@id" ? String(item).replace("/en/", "/uk/") : shape(item)]))
        : typeof value;
    for (const path of graphs.uk.keys()) assert.deepEqual(shape(scripts(path, "en")), shape(scripts(path, "uk")), path);
  });

  test("is valid JSON that cannot close the script tag", () => {
    forEveryPage((path, locale) => {
      for (const script of scripts(path, locale)) {
        const text = serializeJsonLd(script);
        assert.equal(text.includes("<"), false);
        assert.deepEqual(JSON.parse(text), script);
      }
    });
  });
});

describe("product pages", () => {
  test("the specification rows are copied as they are shown", () => {
    const page = getProductPageModel("d-10", "uk");
    const product = find("/products/d-10", "uk", "ProductModel")!;
    assert.deepEqual(
      (product.additionalProperty as JsonLdNode[]).map(({ name, value }) => ({ label: name, value })),
      page.specs!.rows,
    );
    assert.equal(product.description, page.hero.lead);
    assert.equal(product.category, "Діабет");
  });

  test("figures of a table with a caption keep the caption", () => {
    const product = find("/products/inteliq", "uk", "ProductModel")!;
    const properties = product.additionalProperty as JsonLdNode[];
    assert.ok(properties.length > 0);
    for (const property of properties) assert.match(String(property.description), /Assayed Multiqual/);
  });

  test("documents of the page are its subjectOf", () => {
    const product = find("/products/inteliq", "en", "ProductModel")!;
    const shown = getProductPageModel("inteliq", "en").documents!.items;
    assert.deepEqual((product.subjectOf as JsonLdNode[]).map(({ name, url }) => [name, url]), shown.map((doc) => [doc.title, doc.href]));
  });

  test("the test menu belongs to the MAGLUMI series, never to X3, X6 or X8", () => {
    const menuUrl = `${siteUrl}/uk/test-menus/snibe-clia-test-menu`;
    for (const slug of ["maglumi-x3", "maglumi-x6", "maglumi-x8"]) {
      const { isVariantOf, ...model } = find(`/products/${slug}`, "uk", "ProductModel")!;
      const series = isVariantOf as JsonLdNode;
      assert.equal(series["@id"], `${siteUrl}/#series-maglumi`);
      assert.equal((series.subjectOf as JsonLdNode)["@id"], `${menuUrl}#webpage`);
      assert.equal(/test-menus|278/.test(JSON.stringify(model)), false, slug);
    }
    const menu = find("/test-menus/snibe-clia-test-menu", "uk", "CollectionPage")!;
    assert.equal(menu["@id"], `${menuUrl}#webpage`);
    assert.equal((menu.about as JsonLdNode)["@id"], `${siteUrl}/#series-maglumi`);
    assert.equal(/X[368]\b/.test(JSON.stringify(menu)), false);
  });
});

test("a reagents page is about its instrument, under the id of the instrument's own page", () => {
  const reagents = find("/products/d-10-reagents", "uk", "CollectionPage")!;
  assert.equal((reagents.about as JsonLdNode)["@id"], find("/products/d-10", "en", "ProductModel")!["@id"]);
});

test("the page of a brand is about the manufacturer", () => {
  const page = find("/brands/bio-rad", "en", "CollectionPage")!;
  assert.equal((page.about as JsonLdNode)["@id"], `${siteUrl}/#manufacturer-bio-rad`);
});

test("the five services are provided by LabWell", () => {
  const services = objects(scripts("/services", "uk")).filter((node) => node["@type"] === "Service");
  assert.equal(services.length, 5);
  for (const service of services) assert.deepEqual(service.provider, { "@id": organizationId(siteUrl) });
});
