/**
 * The routes in `app/` as Next calls them: what the site builds, what it tells search engines about it, and the
 * route handlers. Everything runs as for the open site (the real domain).
 */
import assert from "node:assert/strict";
import { existsSync, globSync, readFileSync } from "node:fs";
import { registerHooks } from "node:module";
import test from "node:test";
import { fileURLToPath } from "node:url";

import type { Metadata, MetadataRoute } from "next";
import ts from "typescript";

import { hiddenPages } from "../content/hidden.ts";
import { locales } from "../i18n/config.ts";
import { withLocale } from "./locale-routing.ts";
import { ogImagePath } from "./social-metadata.ts";

const siteUrl = "https://labwell.com.ua";
const appDir = new URL("../app/", import.meta.url);

/* ---------- Next's modules in Node ---------- */

// Added to tools/test-loader.mjs: JSX, relative imports without an extension, and styles, which no test looks at.
registerHooks({
  resolve(specifier, context, next) {
    if (specifier.endsWith(".css")) return { url: "data:text/javascript,export default {}", shortCircuit: true };
    if (/^\.\.?\//.test(specifier) && context.parentURL && !context.parentURL.includes("/node_modules/")) {
      const base = new URL(specifier, context.parentURL).href;
      const end = [".ts", ".tsx"].find((extension) => existsSync(fileURLToPath(base + extension)));
      if (end) return next(base + end, context);
    }
    return next(specifier, context);
  },
  load(url, context, next) {
    if (!url.endsWith(".tsx")) return next(url, context);
    const { outputText } = ts.transpileModule(readFileSync(fileURLToPath(url), "utf8"), {
      compilerOptions: { target: ts.ScriptTarget.ESNext, module: ts.ModuleKind.ESNext, jsx: ts.JsxEmit.ReactJSX },
    });
    return { format: "module", source: outputText, shortCircuit: true };
  },
});

// Read once, when lib/site-config.ts loads: everything that depends on it is imported below, not at the top.
process.env.NEXT_PUBLIC_SITE_URL = siteUrl;
const { listPublicPaths } = await import("./metadata-routes.ts");
const { getOgSubject } = await import("./og/subject.ts");
const { renderOgCard } = await import("./og/card.tsx");

type Params = Record<string, string | string[]>;
type RouteModule = {
  dynamicParams?: boolean;
  generateStaticParams?: () => Params[];
  generateMetadata?: (props: { params: Promise<Params> }) => Promise<Metadata>;
  GET?: (request: Request, context: { params: Promise<Params> }) => Promise<Response>;
  default?: unknown;
};

const load = (file: string) => import(new URL(file, appDir).href) as Promise<RouteModule>;

const [searchIndex, og, llms, sitemap, robots] = await Promise.all([
  load("[locale]/search-index/route.ts"),
  load("[locale]/og/[[...path]]/route.tsx"),
  load("llms.txt/route.ts"),
  load("sitemap.ts"),
  load("robots.ts"),
]);
const entries = (sitemap.default as () => MetadataRoute.Sitemap)();

const get = (route: RouteModule, params: Params = {}) => route.GET!(new Request(siteUrl), { params: Promise.resolve(params) });

/* ---------- Pages ---------- */

/** Every page that `next build` makes in one language: its site path, and the route with its parameters. */
async function builtPages() {
  // The catch-all route is the 404 page: it answers what no other route does.
  const files = globSync("[[]locale]/**/page.tsx", { cwd: appDir }).filter((file) => !file.includes("[...rest]"));
  const pages = await Promise.all(files.map(async (file) => {
    const route = await load(file);
    const pattern = file.replace("[locale]", "").replace(/\/page\.tsx$/, "");
    if (!pattern.includes("[")) return [{ path: pattern || "/", route, params: {} }];
    assert.equal(route.dynamicParams, false, `${file} would answer an unknown address, a hidden page too`);
    return route.generateStaticParams!().map((params) => ({
      path: pattern.replace(/\[(\w+)\]/g, (_, name: string) => String(params[name])),
      route,
      params,
    }));
  }));
  return pages.flat();
}
const pages = await builtPages();

test("the sitemap lists exactly the pages that the site builds, in both languages", () => {
  const built = pages.flatMap(({ path }) => locales.map((locale) => siteUrl + withLocale(locale, path)));
  assert.ok(built.length > 50);
  assert.deepEqual(entries.map(({ url }) => url).sort(), built.sort());
});

test("no hidden page is built", () => {
  const built = new Set(pages.map(({ path }) => path));
  assert.deepEqual(Object.keys(hiddenPages).filter((path) => built.has(path)), []);
});

test("a page names the same address and language versions as the sitemap, and lets itself be indexed", async () => {
  const absolute = (address: unknown) => new URL(String(address), siteUrl).href;
  const cards = new Set(og.generateStaticParams!().map(({ locale, path }) => `/${String(locale)}/og/${(path as string[]).join("/")}`));

  for (const { path, route, params } of pages) {
    for (const locale of locales) {
      const url = siteUrl + withLocale(locale, path);
      const { alternates, robots: pageRobots, openGraph } = await route.generateMetadata!({ params: Promise.resolve({ ...params, locale }) });
      assert.equal(absolute(alternates?.canonical), url);
      const languages = Object.entries(alternates?.languages ?? {}).map(([language, address]) => [language, absolute(address)]);
      assert.deepEqual(Object.fromEntries(languages), entries.find((entry) => entry.url === url)?.alternates?.languages, url);
      assert.equal(pageRobots, undefined, url);
      const [image] = openGraph?.images as Array<{ url: string }>;
      assert.ok(cards.has(image.url), `${url}: no card at ${image.url}`);
    }
  }
});

test("robots.txt of the real domain opens the site and names the sitemap", () => {
  assert.deepEqual((robots.default as () => MetadataRoute.Robots)(), {
    rules: { userAgent: "*", allow: "/" },
    sitemap: `${siteUrl}/sitemap.xml`,
  });
});

/* ---------- Route handlers ---------- */

test("llms.txt is plain text in UTF-8, and all its links are in the sitemap", async () => {
  const response = await get(llms);
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("content-type"), "text/plain; charset=utf-8");
  const links = [...(await response.text()).matchAll(/\]\((\S+)\)/g)].map(([, url]) => url);
  const known = new Set(entries.map(({ url }) => url));
  assert.ok(links.length > 50);
  assert.deepEqual(links.filter((url) => !known.has(url)), []);
});

test("the search index answers in the language of its address, stays out of search engines and names real photos", async () => {
  assert.deepEqual(searchIndex.generateStaticParams!(), locales.map((locale) => ({ locale })));
  for (const locale of locales) {
    const response = await get(searchIndex, { locale });
    assert.equal(response.status, 200);
    assert.equal(response.headers.get("x-robots-tag"), "noindex");
    const { items } = (await response.json()) as { items: Array<{ href: string; image?: string }> };
    assert.ok(items.every(({ href }) => href.startsWith(`/${locale}/`)));
    const photos = items.flatMap(({ image }) => image ?? []);
    assert.ok(photos.length > 0);
    assert.deepEqual(photos.filter((photo) => !existsSync(new URL(`../public${photo}`, import.meta.url))), []);
  }
  assert.equal((await get(searchIndex, { locale: "de" })).status, 404);
});

test("there is a card for every public page and for no other address", async () => {
  const cards = og.generateStaticParams!().map(({ locale, path }) => `/${String(locale)}/og/${(path as string[]).join("/")}`);
  assert.deepEqual(cards.sort(), locales.flatMap((locale) => listPublicPaths().map((path) => ogImagePath(locale, path))).sort());

  const unknown: Params[] = [
    ...Object.keys(hiddenPages).map((path) => ({ locale: "uk", path: `${path.slice(1)}.png`.split("/") })),
    { locale: "uk", path: ["products", "nothing.png"] },
    { locale: "uk", path: ["products", "maglumi-x8"] },
    { locale: "de", path: ["products", "maglumi-x8.png"] },
    { locale: "uk" },
  ];
  for (const params of unknown) assert.equal((await get(og, params)).status, 404, JSON.stringify(params));
});

test("a card is a 1200×630 PNG", async () => {
  const response = await get(og, { locale: "uk", path: ["products", "maglumi-x8.png"] });
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("content-type"), "image/png");
  const image = Buffer.from(await response.arrayBuffer());
  assert.deepEqual([image.toString("latin1", 1, 4), image.readUInt32BE(16), image.readUInt32BE(20)], ["PNG", 1200, 630]);
});

test("the fonts of the card have every letter of its texts, so a build asks no font from Google", async (t) => {
  const subjects = await Promise.all(locales.flatMap((locale) => listPublicPaths().map((path) => getOgSubject(locale, path))));
  // One card with each letter of all the cards, in both of its fonts.
  const letters = [...new Set(subjects.flatMap(({ title, eyebrow = "" }) => [...title, ...eyebrow]))].join("");

  const realFetch = globalThis.fetch;
  const requests: string[] = [];
  t.mock.method(globalThis, "fetch", (input: string | URL | Request, init?: RequestInit) => {
    const address = input instanceof Request ? input.url : String(input);
    // The renderer loads its own code from a data: address. It hides a failed request, so the list tells.
    if (address.startsWith("data:")) return realFetch(input, init);
    requests.push(address);
    return Promise.reject(new Error("No network in tests"));
  });
  await (await renderOgCard({ title: letters, eyebrow: letters })).arrayBuffer();
  assert.deepEqual(requests, []);
});

test("the card of every page but the home page carries the name of that page", async () => {
  for (const locale of locales) {
    const { title: company } = await getOgSubject(locale, "/");
    for (const path of listPublicPaths()) {
      if (path !== "/") assert.notEqual((await getOgSubject(locale, path)).title, company, `${locale} ${path}`);
    }
  }
});
