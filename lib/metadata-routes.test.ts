import assert from "node:assert/strict";
import test from "node:test";

import { buildRobots, buildSitemap, listPublicPaths } from "./metadata-routes.ts";

const productionUrl = "https://labwell.com.ua";

test("builds localized sitemap entries from public route sources", () => {
  const paths = listPublicPaths();
  const sitemap = buildSitemap(productionUrl);

  assert.equal(sitemap.length, paths.length * 2);
  assert.ok(sitemap.some(({ url }) => url === `${productionUrl}/uk/products/maglumi-x3`));
  assert.ok(sitemap.some(({ url }) => url === `${productionUrl}/en/products/maglumi-x3`));
  assert.ok(sitemap.some(({ url }) => url === `${productionUrl}/uk/brands/snibe`));
  assert.ok(sitemap.some(({ url }) => url === `${productionUrl}/en/clinical-directions/immunoassay`));

  for (const entry of sitemap) {
    assert.ok(entry.url.startsWith(`${productionUrl}/`), entry.url);
    const languages = entry.alternates?.languages;
    assert.deepEqual(Object.keys(languages ?? {}).sort(), ["en", "uk", "x-default"]);
    assert.equal(languages?.["x-default"], languages?.uk);
    assert.equal(entry.lastModified, undefined);
    assert.ok(languages?.uk?.startsWith(`${productionUrl}/uk`));
    assert.ok(languages?.en?.startsWith(`${productionUrl}/en`));
  }
});

test("includes product, group and test menu pages and excludes service and redirect-only routes", () => {
  const paths = listPublicPaths();

  assert.ok(paths.includes("/products/d-100"));
  assert.ok(paths.includes("/products/id-card-equipment"));
  assert.ok(!paths.includes("/products"));
  assert.ok(paths.includes("/test-menus/snibe-clia-test-menu"));
  assert.ok(!paths.includes("/products/software"));
  assert.ok(!paths.includes("/products/quality-control/controls"));
});

test("every address but the real domain is closed to crawlers", () => {
  for (const origin of ["https://labwell.vercel.app", "https://www.labwell.com.ua", "http://localhost:3000"]) {
    assert.deepEqual(buildRobots(`${origin}/`), { rules: { userAgent: "*", disallow: "/" }, sitemap: `${origin}/sitemap.xml` });
  }
});

test("the real domain is open to every crawler, AI crawlers included", () => {
  assert.deepEqual(buildRobots(productionUrl), { rules: { userAgent: "*", allow: "/" }, sitemap: `${productionUrl}/sitemap.xml` });
});
