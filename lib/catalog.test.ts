import assert from "node:assert/strict";
import { readdirSync } from "node:fs";
import test from "node:test";

import { awaitingContent } from "../content/hidden.ts";
import { brandPages, clinicalPages, products } from "../content/index.ts";
import {
  allPages,
  categories,
  contentPages,
  findCatalogProblems,
  getBrandPage,
  getBrandSections,
  getBrandProducts,
  getCategory,
  getDirectionSections,
  getListingBlocks,
  getMenuPages,
  getProduct,
  getRouteParams,
  getRouteTarget,
  listPages,
  type ContentPage,
} from "./catalog.ts";
import { hasTestMenuContent, loadBrandPage, productsRouteKind } from "./site-content/load.ts";

/** Slugs of new pages whose texts are not there yet (content/hidden.ts). */
const waiting = new Set<string>(awaitingContent.map((path) => path.split("/").pop()!));

test("content catalog is consistent", () => {
  assert.deepEqual(findCatalogProblems(), []);
});

test("every content file is registered in content/index.ts", async () => {
  const registry = { products, clinical: clinicalPages, "brand-pages": brandPages };
  for (const [folder, registered] of Object.entries(registry)) {
    const files = readdirSync(new URL(`../content/${folder}/`, import.meta.url)).filter((file) =>
      file.endsWith(".ts"),
    );
    for (const file of files) {
      const { default: entry } = await import(`../content/${folder}/${file}`);
      assert.ok(
        (registered as readonly unknown[]).includes(entry),
        `content/${folder}/${file} is not listed in content/index.ts`,
      );
    }
    assert.equal(files.length, registered.length, `content/${folder} has unregistered or duplicate entries`);
  }
});

test("derives canonical URLs from the content kind", () => {
  assert.equal(getProduct("maglumi-x8")?.path, "/products/maglumi-x8");
  assert.equal(getBrandPage("snibe")?.path, "/brands/snibe");
  assert.equal(allPages.find((page) => page.slug === "biossays-biochemistry")?.path, "/brands/snibe/biossays-biochemistry");
  assert.equal(getProduct("does-not-exist"), undefined);
  assert.equal(allPages.find((page) => page.slug === "vasculitis")?.path, "/clinical-directions/autoimmune-diseases/vasculitis");
});

test("the five directions list their live pages by section, in the agreed order", () => {
  const tree = categories.map(({ group }) => [
    group.id,
    getDirectionSections(group.id).map((section) => [section.id, section.pages.map((page) => page.slug)]),
  ]);
  const expected = [
    ["immunoassay", [["equipment", ["maglumi-x3", "maglumi-x6", "maglumi-x8"]], ["test-menu", ["snibe-clia-test-menu"]]]],
    ["biochemistry", [["equipment", ["biossays-240-plus", "biossays-c8"]], ["test-menu", ["snibe-biochemistry-test-menu"]]]],
    ["diabetes", [["d-10", ["d-10", "d-10-reagents"]], ["d-100", ["d-100", "d-100-reagents"]]]],
    ["immunohematology", [["equipment", ["id-card-equipment", "ih-500-next-system"]], ["reagents", ["immunohematology-reagents"]]]],
    ["quality-control", [
      ["internal", ["chemistry-controls", "immunoassay-controls", "infectious-disease-controls", "molecular-controls", "inteliq", "liquichek-serum-indices"]],
      ["external", ["external-quality-control"]],
      ["software", ["unity"]],
    ]],
  ] as const;
  assert.deepEqual(
    tree,
    expected.map(([group, sections]) => [
      group,
      sections.map(([id, slugs]) => [id, slugs.filter((slug) => !waiting.has(slug))] as const).filter(([, slugs]) => slugs.length > 0),
    ]),
  );
});

test("reports duplicate URLs, bad slugs and unknown menu places", () => {
  const [page] = contentPages;
  const broken: ContentPage[] = [
    page,
    page,
    { ...page, path: "/products/Bad Slug", slug: "Bad Slug" },
    { ...page, path: "/products/x", slug: "x", placement: { menu: "clinical", group: "nope", order: 0 } },
    {
      ...page,
      path: "/products/y",
      slug: "y",
      placement: { menu: "clinical", group: "biochemistry", section: "nope", order: 0 },
    },
  ];
  const problems = findCatalogProblems(broken);
  assert.ok(problems.some((item) => item.startsWith("Duplicate URL")));
  assert.ok(problems.some((item) => item.startsWith("Invalid slug")));
  assert.ok(problems.some((item) => item.includes('unknown direction "nope"')));
  assert.ok(problems.some((item) => item.includes('unknown section "nope"')));
});

test("only directions with live pages have a page; sections have none", () => {
  assert.equal(getCategory("immunoassay")?.path, "/clinical-directions/immunoassay");
  assert.equal(getCategory("hemostasis"), undefined);
  assert.equal(getRouteTarget("/clinical-directions/immunoassay")?.type, "category");
  assert.equal(getRouteTarget("/clinical-directions/immunoassay/equipment"), undefined);
  assert.deepEqual(getRouteParams("/clinical-directions", ["directionSlug"]).map((params) => params.directionSlug), categories.map(({ group }) => group.id));
  assert.equal(getRouteTarget("/products/maglumi-x8")?.type, "page");
  assert.equal(getRouteTarget("/products/unknown"), undefined);
});

test("the root lists the directions with links to their pages", () => {
  const directions = getListingBlocks("en");
  assert.deepEqual(directions.map((block) => block.title), ["Immunoassay", "Biochemistry", "Diabetes", "Immunohematology", "Quality control"]);
  assert.equal(directions[0].href, "/en/clinical-directions/immunoassay");
  assert.deepEqual(directions[0].pages, getMenuPages("clinical", "immunoassay"));
});

test("a brand page groups the live pages of the brand by direction", () => {
  const sections = getBrandSections("snibe");
  assert.deepEqual(sections.map((section) => [section.id, section.pages.length]), [["immunoassay", 4], ["biochemistry", 3]]);
  assert.deepEqual(new Set(sections.flatMap((section) => section.pages)), new Set(getBrandProducts("snibe")));
});

test("every live page has a template of its own, so the draft fallback is never shown", () => {
  for (const page of contentPages) {
    if (page.kind === "brand") {
      assert.equal(page.slug, "", page.path);
      for (const locale of ["uk", "en"] as const) assert.ok(loadBrandPage(page.brand.id, locale).h1, page.path);
    } else {
      assert.equal(page.kind, "product", page.path);
      const live = page.path.startsWith("/test-menus/") ? hasTestMenuContent(page.slug) : productsRouteKind(page.slug);
      assert.ok(live, page.path);
    }
    if (page.kind === "brand") assert.equal(page.todoNote, undefined, page.path);
  }
});

test("reports direction URLs that clash with content pages and parents outside the direction", () => {
  const [page] = contentPages;
  assert.ok(findCatalogProblems([{ ...page, path: "/clinical-directions/diabetes" }]).some((item) => item.includes("Direction URL /clinical-directions/diabetes")));
  assert.ok(findCatalogProblems([{ ...page, parent: "d-10" }]).some((item) => item.includes('parent "d-10"')));
});

test("reports SEO titles with the site name, duplicate titles and missing item types", () => {
  const product = getProduct("maglumi-x8")!;
  const other = getProduct("maglumi-x6")!;
  const x3 = getProduct("maglumi-x3")!;
  const problems = findCatalogProblems([
    product,
    { ...other, seoTitle: product.seoTitle, itemType: undefined, description: { uk: " ", en: "" } },
    { ...x3, seoTitle: { uk: "MAGLUMI X3 | Labwell", en: "MAGLUMI X3 | Labwell" } },
  ]);
  assert.ok(problems.some((item) => item.includes('must not end with "Labwell" (uk)')));
  assert.ok(problems.some((item) => item.includes("seoTitle duplicates /products/maglumi-x8 (en)")));
  assert.ok(problems.some((item) => item.includes("products need an itemType (uk)")));
  assert.ok(problems.some((item) => item.includes("empty description (en)")));
});

test("every product has a name, type and SEO title in both languages", () => {
  for (const page of listPages("product")) {
    for (const locale of ["uk", "en"] as const) {
      assert.ok(page.navLabel[locale], `${page.path}: navLabel (${locale})`);
      assert.ok(page.itemType?.[locale], `${page.path}: itemType (${locale})`);
      assert.ok(!page.seoTitle[locale].includes("Labwell"), `${page.path}: seoTitle (${locale})`);
    }
  }
});
