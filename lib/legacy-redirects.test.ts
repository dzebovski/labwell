import assert from "node:assert/strict";
import test from "node:test";

import { awaitingContent, hiddenPages } from "../content/hidden.ts";
import { allPages, categories, getBrandSections, getPageByPath, getRouteTarget } from "./catalog.ts";
import { isRedirectedPath, redirectRules, redirects } from "./legacy-redirects.ts";
import { buildLlmsTxt } from "./llms.ts";
import { listPublicPaths } from "./metadata-routes.ts";
import { resolveHref } from "./site-content/links.ts";
import { loadGroup } from "./site-content/load.ts";

const target = (from: string) => redirects.find((entry) => entry.from === from);

test("addresses replaced by a live page redirect permanently, with the anchor", () => {
  assert.deepEqual(target("/products/gel-testing"), {
    from: "/products/gel-testing",
    to: "/products/immunohematology-reagents#gel-testing",
    permanent: true,
  });
  assert.deepEqual(target("/products/maglumi-clia-test-menu-278-parameters"), {
    from: "/products/maglumi-clia-test-menu-278-parameters",
    to: "/test-menus/snibe-clia-test-menu",
    permanent: true,
  });
});

test("an address whose replacement is hidden goes straight to a live page, temporarily", () => {
  assert.deepEqual(target("/products/satlars-t8"), { from: "/products/satlars-t8", to: "/clinical-directions", permanent: false });
  assert.deepEqual(target("/products/unityweb"), { from: "/products/unityweb", to: "/products/unity#unityweb", permanent: false });
  assert.equal(target("/products/ih-com")?.to, "/clinical-directions/immunohematology");
  assert.equal(target("/clinical-directions/cardiology/cardiac-advance-qc")?.to, "/clinical-directions/immunoassay");
});

test("retired listings lead to the nearest direction, temporarily", () => {
  for (const [from, to] of [
    ["/products", "/clinical-directions"],
    ["/brands/snibe/products", "/brands/snibe"],
    ["/brands/bio-rad/products", "/brands/bio-rad"],
    ["/products/equipment/clia", "/clinical-directions/immunoassay"],
    ["/products/equipment/hba1c", "/clinical-directions/diabetes"],
    ["/products/qc-software", "/clinical-directions/quality-control"],
    ["/clinical-directions/blood-banks", "/clinical-directions/immunohematology"],
    ["/clinical-directions/diabetes-and-metabolism/hba1c-analyzers", "/clinical-directions/diabetes"],
  ]) assert.deepEqual(target(from), { from, to, permanent: false });
});

test("no address redirects twice or to a redirect, and every target is live with its anchor", () => {
  const sources = redirects.map(({ from }) => from);
  assert.equal(new Set(sources).size, sources.length);
  for (const { from, to } of redirects) {
    const [path, anchor] = to.split("#");
    assert.equal(sources.includes(path), false, `${from} → ${to}`);
    // A page that waits for its texts is the only allowed gap: the list is empty before the release.
    if (awaitingContent.includes(path)) continue;
    assert.ok(path === "/clinical-directions" || getRouteTarget(path), `${from} → ${to}`);
    if (anchor) {
      const items = loadGroup(path.split("/")[2], "uk").G3_items;
      assert.ok(items.show && items.items.some((item) => item.anchor === anchor), `${from} → ${to}`);
    }
  }
});

test("a redirect never shadows a live page or direction", () => {
  for (const { from } of redirects) assert.equal(getRouteTarget(from), undefined, from);
});

test("rules cover both locales", () => {
  const rules = redirectRules();
  assert.equal(rules.length, redirects.length);
  assert.deepEqual(rules.find((rule) => rule.source.endsWith("/products/maglumi-x10")), {
    source: "/:locale(uk|en)/products/maglumi-x10",
    destination: "/:locale/clinical-directions/immunoassay",
    permanent: false,
  });
});

test("hidden pages have an entry and redirect temporarily", () => {
  const known = new Set(allPages.map((page) => page.path));
  for (const path of [...Object.keys(hiddenPages), ...awaitingContent]) assert.ok(known.has(path), path);
  for (const path of Object.keys(hiddenPages)) assert.equal(target(path)?.permanent, false, path);
});

test("hidden pages are absent from the catalog, brand listings, sitemap, llms.txt and content links", () => {
  const publicPaths = new Set(listPublicPaths());
  const llms = buildLlmsTxt("https://labwell.com.ua");
  const listed = new Set(["snibe", "bio-rad"].flatMap((id) => getBrandSections(id).flatMap((block) => block.pages.map((page) => page.path))));
  for (const path of [...Object.keys(hiddenPages), ...awaitingContent]) {
    assert.equal(getPageByPath(path), undefined, path);
    assert.equal(isRedirectedPath(path), true, path);
    assert.equal(publicPaths.has(path), false, path);
    assert.equal(listed.has(path), false, path);
    assert.equal(new RegExp(`${path}(?![\\w-])`).test(llms), false, path);
    assert.equal(resolveHref(path, "uk"), null, path);
  }
  for (const { path } of categories) assert.ok(publicPaths.has(path), path);
  for (const { from } of redirects) assert.equal(publicPaths.has(from), false, from);
});
