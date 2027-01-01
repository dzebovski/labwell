import assert from "node:assert/strict";
import test from "node:test";

// Next's testing tools expect the globals of its server; this import has to be the first of them.
import "next/dist/server/node-environment-baseline.js";
import testing from "next/experimental/testing/server.js";

import { awaitingContent, hiddenPages } from "../content/hidden.ts";
import { locales } from "../i18n/config.ts";
import nextConfig from "../next.config.ts";
import { allPages, categories, getBrandSections, getPageByPath } from "./catalog.ts";
import { isRedirectedPath, redirects } from "./legacy-redirects.ts";
import { buildLlmsTxt } from "./llms.ts";
import { withLocale } from "./locale-routing.ts";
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
  assert.deepEqual(target("/products/unityweb"), { from: "/products/unityweb", to: "/products/unity", permanent: false });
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

/** Addresses that a rule of next.config.ts catches: `/:locale(uk|en)/a/:x(b|c)/:area` → /uk/a/b/any, /en/a/c/any… */
function examples(source: string): string[] {
  const choice = /:\w+(?:\(([^)]+)\))?/.exec(source);
  if (!choice) return [source];
  return (choice[1]?.split("|") ?? ["any"]).flatMap((value) => examples(source.replace(choice[0], value)));
}

/** Where Next sends the address, with all the rules of the site applied in their order. */
async function follow(address: string) {
  const { headers } = await testing.unstable_getResponseFromNextConfig({ url: `https://labwell.com.ua${address}`, nextConfig });
  return headers.get("location")?.replace("https://labwell.com.ua", "");
}

test("every rule leads to a live page and its anchor in one step, in the same language", async () => {
  // The rules of the other hosts keep the path: lib/next-config.test.ts.
  const rules = (await nextConfig.redirects!()).filter((rule) => !rule.has);
  const livePages = new Set(listPublicPaths());
  assert.ok(rules.length >= redirects.length);

  for (const { source, destination } of rules) {
    for (const address of examples(source)) {
      const locale = address.slice(1, 3);
      // Another answer means that an earlier rule catches the same address.
      assert.equal(await follow(address), destination.replace(":locale", locale), address);
    }
    const [path, anchor] = destination.replace("/:locale", "").split("#");
    // A page that waits for its texts is the only allowed gap: the list is empty before the release.
    if (awaitingContent.includes(path)) continue;
    assert.ok(livePages.has(path), `${source} → ${destination}`);
    if (anchor) {
      const items = loadGroup(path.split("/")[2], "uk").G3_items;
      assert.ok(items.show && items.items.some((item) => item.anchor === anchor), `${source} → ${destination}`);
    }
  }
});

test("no rule catches a live page", async () => {
  for (const locale of locales) {
    for (const path of listPublicPaths()) assert.equal(await follow(withLocale(locale, path)), undefined, path);
  }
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
