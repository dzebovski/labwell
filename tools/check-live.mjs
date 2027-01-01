#!/usr/bin/env node
/**
 * Checks a running site from outside: is it open or closed to search engines as it should be, and does every public
 * address answer. Only GET and HEAD requests. Exit code 1 when anything fails.
 *
 *   node tools/check-live.mjs labwell.com.ua             the real domain: open to search engines
 *   node tools/check-live.mjs labwell.vercel.app         any other host: the closed test site
 *   node tools/check-live.mjs http://localhost:3000 --open    a build made with NEXT_PUBLIC_SITE_URL=https://labwell.com.ua
 */
const PUBLIC_ORIGIN = "https://labwell.com.ua";
const TEST_ORIGIN = "https://labwell.vercel.app";
const CONCURRENCY = 6;
const TIMEOUT_MS = 15_000;

const args = process.argv.slice(2);
const host = args.find((arg) => !arg.startsWith("--"));
const unknownFlag = args.find((arg) => arg.startsWith("--") && !["--open", "--closed"].includes(arg));
if (!host || unknownFlag) {
  console.error("usage: node tools/check-live.mjs <host> [--open | --closed]");
  process.exit(2);
}
/** The address under test. */
const { origin } = new URL(host.includes("://") ? host : `https://${host}`);
const isOpen = args.includes("--open") || (origin === PUBLIC_ORIGIN && !args.includes("--closed"));
/** The address that the pages must name as their own. */
const siteOrigin = isOpen ? PUBLIC_ORIGIN : TEST_ORIGIN;
const isPreview = origin !== TEST_ORIGIN && origin.endsWith(".vercel.app");
/** Extra addresses of a deployment tell crawlers to stay away in a header. */
const expectsNoindex = isPreview || (isOpen && origin !== PUBLIC_ORIGIN);

/** What failed → where. One broken rule on 72 pages is one line of the report. */
const failures = new Map();
let passed = 0;
function check(ok, what, where = "") {
  if (ok) passed++;
  else failures.set(what, [...(failures.get(what) ?? []), where].filter(Boolean));
}

async function request(url, method = "GET") {
  for (let attempt = 1; ; attempt++) {
    try {
      const response = await fetch(url, { method, redirect: "manual", signal: AbortSignal.timeout(TIMEOUT_MS) });
      const location = response.headers.get("location");
      return { status: response.status, headers: response.headers, location: location && new URL(location, url).href, text: await response.text() };
    } catch (error) {
      if (attempt === 2) return { status: 0, headers: new Headers(), location: null, text: "", error: error.cause?.code ?? error.name };
    }
  }
}
const get = (path) => request(origin + path);

async function eachLimited(items, work) {
  const queue = [...items];
  await Promise.all(Array.from({ length: CONCURRENCY }, async () => {
    while (queue.length) await work(queue.shift());
  }));
}

const decode = (text) => text.replaceAll("&amp;", "&");
/** Attributes of every tag with this name. */
function tags(html, name) {
  return [...html.matchAll(new RegExp(`<${name}\\s([^>]*)>`, "g"))].map(([, source]) =>
    Object.fromEntries([...source.matchAll(/([\w:-]+)="([^"]*)"/g)].map(([, key, value]) => [key.toLowerCase(), decode(value)])));
}
const metaContent = (html, key) => tags(html, "meta").find((tag) => tag.name === key || tag.property === key)?.content;
const isNoindex = (text) => /\bnoindex\b/i.test(text ?? "");

function checkHeaders({ headers }, where) {
  const csp = headers.get("content-security-policy") ?? "";
  check(csp, "no enforced Content-Security-Policy", where);
  if (csp) {
    for (const rule of ["default-src 'self'", "object-src 'none'", "base-uri 'none'", "form-action 'self'", "frame-ancestors 'none'"]) {
      check(csp.split(/;\s*/).includes(rule), `Content-Security-Policy lacks ${rule}`, where);
    }
    check(isPreview || !/https?:|wss?:|\*|unsafe-eval/.test(csp), "Content-Security-Policy allows foreign sources", where);
  }
  check(Number(headers.get("strict-transport-security")?.match(/max-age=(\d+)/)?.[1]) >= 31_536_000, "Strict-Transport-Security is missing or short", where);
  check(headers.get("x-content-type-options") === "nosniff", "no X-Content-Type-Options: nosniff", where);
  check(headers.get("x-frame-options") === "DENY", "no X-Frame-Options: DENY", where);
  check(headers.get("referrer-policy") === "strict-origin-when-cross-origin", "no Referrer-Policy", where);
  check(headers.get("permissions-policy")?.includes("camera=()"), "no Permissions-Policy", where);
}

/** robots.txt, sitemap.xml, llms.txt and the search index. Returns the sitemap: address → its language versions. */
async function checkFiles() {
  const [robots, sitemap, llms, index] = await Promise.all(["/robots.txt", "/sitemap.xml", "/llms.txt", "/uk/search-index"].map(get));

  check(robots.status === 200, `robots.txt answers ${robots.status}`);
  const closesAll = /^disallow:\s*\/\s*$/im.test(robots.text);
  if (isOpen) check(!/^disallow:\s*\S/im.test(robots.text), "robots.txt closes something on the open site");
  // A preview may be open here: its noindex header is what keeps it out of the search.
  else if (!isPreview) check(closesAll, "robots.txt does not close the test site");
  check(robots.text.includes(`Sitemap: ${siteOrigin}/sitemap.xml`), `robots.txt does not name ${siteOrigin}/sitemap.xml`);
  checkHeaders(robots, "/robots.txt");

  check(sitemap.status === 200, `sitemap.xml answers ${sitemap.status}`);
  const pages = new Map(
    [...sitemap.text.matchAll(/<url>([\s\S]*?)<\/url>/g)].map(([, entry]) => [
      decode(entry.match(/<loc>(.*?)<\/loc>/)?.[1] ?? ""),
      Object.fromEntries(tags(entry, "xhtml:link").map((tag) => [tag.hreflang, tag.href])),
    ]),
  );
  check(pages.size >= 2, "sitemap.xml has no addresses");

  check(llms.status === 200, `llms.txt answers ${llms.status}`);
  check(llms.text.includes(`${siteOrigin}/`), `llms.txt does not link to ${siteOrigin}`);
  check(index.status === 200 && isNoindex(index.headers.get("x-robots-tag")), "/uk/search-index is not 200 with noindex");
  return pages;
}

async function checkPage(url, languages) {
  check(url.startsWith(`${siteOrigin}/`), `sitemap.xml has addresses outside ${siteOrigin}`, url);
  const path = url.slice(new URL(url).origin.length);
  const locale = path.split("/")[1];
  const page = await get(path);
  check(page.status === 200, "a sitemap address does not answer 200", `${path} (${page.status || page.error})`);
  if (page.status !== 200) return;
  const html = page.text;
  const links = tags(html, "link");

  const canonical = links.filter((tag) => tag.rel === "canonical").map((tag) => tag.href);
  check(canonical.length === 1 && canonical[0] === url, "canonical is not the address of the page", `${path} → ${canonical.join(", ") || "none"}`);
  check(tags(html, "html")[0]?.lang === locale, "wrong <html lang>", path);
  check(!isNoindex(metaContent(html, "robots")), "a public page has a noindex tag", path);
  check(isNoindex(page.headers.get("x-robots-tag")) === expectsNoindex, expectsNoindex ? "no X-Robots-Tag: noindex" : "X-Robots-Tag: noindex closes the page", path);
  check(!/no-store/.test(page.headers.get("cache-control") ?? ""), "the page is not static (Cache-Control: no-store)", path);
  const otherOrigin = isOpen ? TEST_ORIGIN : PUBLIC_ORIGIN;
  check(!html.includes(otherOrigin), `the page mentions ${otherOrigin}`, path);
  check(metaContent(html, "og:image")?.startsWith(`${siteOrigin}/`), "og:image is missing or on another host", path);

  // Languages: the page and the sitemap say the same, every version is in the sitemap, and a real link leads there.
  const hreflang = Object.fromEntries(links.filter((tag) => tag.rel === "alternate" && tag.hreflang).map((tag) => [tag.hreflang, tag.href]));
  check(hreflang[locale] === url && hreflang.uk && hreflang.en && hreflang["x-default"] === hreflang.uk, "hreflang links are incomplete", path);
  check(["uk", "en", "x-default"].every((key) => hreflang[key] === languages[key]), "hreflang differs between the page and sitemap.xml", path);
  const other = hreflang[locale === "uk" ? "en" : "uk"];
  check(pages.has(other), "the other language is not in sitemap.xml", path);
  check(other && tags(html, "a").some((tag) => tag.href && new URL(tag.href, url).href === other), "no link to the other language in the HTML", path);
}

async function checkRedirects() {
  const cases = [
    ["/", 307, "/uk"],
    ["/products/d-10?utm_source=x", 307, "/uk/products/d-10?utm_source=x"],
    ["/uk/contacts/", 308, "/uk/contacts"],
    ["/uk/products/gel-testing", 308, "/uk/products/immunohematology-reagents#gel-testing"],
    ["/en/products/equipment/clia", 307, "/en/clinical-directions/immunoassay"],
    ["/uk/products/software", 307, "/uk/clinical-directions/quality-control"],
    ["/en/brands/snibe/products", 307, "/en/brands/snibe"],
  ];
  await Promise.all(cases.map(async ([from, status, to]) => {
    const answer = await request(origin + from, "HEAD");
    check(answer.status === status && answer.location === origin + to, "wrong redirect", `${from} → ${answer.status} ${answer.location ?? ""}, expected ${status} ${to}`);
  }));
}

async function checkUnknownAddresses() {
  await Promise.all(["/uk/no-such-page", "/en/products/no-such-product", "/uk/design", "/no-such-file.php"].map(async (path) => {
    const page = await get(path);
    check(page.status === 404, "an unknown address does not answer 404", `${path} (${page.status})`);
    check(isNoindex(metaContent(page.text, "robots")), "a 404 page has no noindex tag", path);
    check(!tags(page.text, "link").some((tag) => tag.rel === "canonical"), "a 404 page has a canonical", path);
    if (path === "/uk/no-such-page") checkHeaders(page, path);
  }));
  const design = await request(`${origin}/design`, "HEAD");
  check(design.status === 404 || design.location === `${origin}/uk/design`, "the internal page /design is public", `(${design.status})`);
}

/** After the launch every other address leads to the real domain, to the same path, in one step. */
async function checkOtherHosts() {
  const path = "/uk/products/d-10?utm_source=x";
  await Promise.all([TEST_ORIGIN, PUBLIC_ORIGIN.replace("://", "://www."), PUBLIC_ORIGIN.replace("https:", "http:")].map(async (from) => {
    const answer = await request(from + path, "HEAD");
    check(answer.status === 308 && answer.location === PUBLIC_ORIGIN + path, "another host does not lead to the real domain", `${from} → ${answer.status || answer.error} ${answer.location ?? ""}`);
  }));
}

console.log(`${origin}: expected ${isOpen ? "OPEN to" : "CLOSED to"} search engines, pages name ${siteOrigin}`);
const home = await get("/uk");
if (home.status !== 200) {
  const reason = { 0: `no answer (${home.error})`, 401: "401: the deployment is protected by Vercel" }[home.status] ?? `${home.status} ${home.location ?? ""}`;
  console.error(`FAIL  /uk: ${reason}. Nothing else was checked.`);
  process.exit(1);
}
checkHeaders(home, "/uk");

const pages = await checkFiles();
await eachLimited(pages, ([url, languages]) => checkPage(url, languages));
const card = metaContent(home.text, "og:image");
if (card) {
  const image = await request(origin + card.slice(new URL(card).origin.length), "HEAD");
  check(image.status === 200 && image.headers.get("content-type") === "image/png", "the preview card of /uk is not a PNG image");
}
await Promise.all([checkRedirects(), checkUnknownAddresses(), ...(origin === PUBLIC_ORIGIN && isOpen ? [checkOtherHosts()] : [])]);

for (const [what, where] of failures) {
  console.error(`FAIL  ${what}${where.length ? `: ${where.slice(0, 3).join("; ")}${where.length > 3 ? ` and ${where.length - 3} more` : ""}` : ""}`);
}
console.log(`${pages.size} pages, ${passed} checks passed, ${failures.size} kinds of failure`);
if (failures.size) process.exitCode = 1;
