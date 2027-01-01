#!/usr/bin/env node
/**
 * Regression guard for refactoring: saves the normalised HTML of every public page of a running build
 * and compares two such snapshots. No dependencies.
 *
 *   node tools/snapshot.mjs take http://localhost:3123 before            every address of its sitemap + extras
 *   node tools/snapshot.mjs take http://localhost:3123 after --urls before   the same addresses as in "before"
 *   node tools/snapshot.mjs diff before after [--max 20]                 exit code 1 when anything differs
 *
 * Options of take: --classes=local (default: CSS-module names without file and hash) | none (ignore classes,
 * for work that renames or splits CSS), --limit N, --concurrency N.
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";

const [command, ...rest] = process.argv.slice(2);
const flags = {};
const args = [];
for (let i = 0; i < rest.length; i++) {
  if (!rest[i].startsWith("--")) args.push(rest[i]);
  else {
    const [key, value] = rest[i].slice(2).split("=");
    flags[key] = value ?? rest[++i];
  }
}

/** Response headers that a refactoring must not change. */
const KEPT_HEADERS = [
  "content-type", "location", "x-robots-tag", "link", "content-security-policy", "content-security-policy-report-only",
  "strict-transport-security", "x-content-type-options", "x-frame-options", "referrer-policy", "permissions-policy",
];
/** Addresses outside the sitemap: files, routes, redirects by the proxy and by next.config, 404. */
const EXTRAS = [
  "/", "/robots.txt", "/llms.txt", "/sitemap.xml", "/uk/search-index", "/en/search-index", "/uk/og/index.png",
  "/products/d-10?utm_source=x", "/uk/products", "/uk/products/maglumi-x10", "/en/products/gel-testing",
  "/uk/products/equipment/clia", "/uk/brands/snibe/products", "/uk/no-such-page", "/uk/products/no-such-product", "/design",
];

const decode = (text) =>
  text.replace(/&(amp|lt|gt|quot|#x27|#39|nbsp);/g, (_, name) => ({ amp: "&", lt: "<", gt: ">", quot: '"', "#x27": "'", "#39": "'", nbsp: "\u00a0" })[name]);

/** CSS-module names: "home-page_direction__NxCMD" (webpack) and "GwIyLq_direction" (Turbopack) → "direction". */
function localClass(name) {
  const font = name.match(/^__(variable|className)_[0-9a-f]+$/);
  if (font) return font[1];
  const local = name.match(/^[\w-]+?_([A-Za-z][\w-]*?)__[\w-]{5}$/) ?? name.match(/^_?[\w-]{6}_([A-Za-z][A-Za-z0-9]*)$/);
  return local ? local[1] : name;
}

function cleanUrl(value) {
  let out = value;
  out = out.replace(/([?&])dpl=[\w-]+&?/g, "$1").replace(/[?&]$/, "");
  // chunk and media hashes: name.0a1b2c3d.webp, name.0a1b2c3d4e5f.css, 1234-abcdef.js
  out = out.replace(/(\/_next\/static\/)[^"'\s]*?([^/"'\s]*)$/, (_, prefix, file) => prefix + file.replace(/[.-][0-9a-z_~-]{8,}(?=\.)/gi, ""));
  return out.replace(/^(\/[\w-]+\.(?:png|ico|svg))\?.*$/, "$1");
}

const sortKeys = (value) =>
  Array.isArray(value) ? value.map(sortKeys)
  : value && typeof value === "object" ? Object.fromEntries(Object.keys(value).sort().map((key) => [key, sortKeys(value[key])]))
  : value;

/** One tag or text per line, so the diff points at the place. */
export function normaliseHtml(html, { classes }) {
  const head = [];
  const jsonLd = [];
  const source = html
    .replace(/<script\b([^>]*)>([\s\S]*?)<\/script>/g, (_, attributes, body) => {
      // RSC payload and chunks are dropped; structured data is content.
      if (attributes.includes("application/ld+json")) jsonLd.push(JSON.stringify(sortKeys(JSON.parse(body)), null, 1));
      return "";
    })
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/g, "")
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<template\b[^>]*><\/template>/g, "");

  // useId() values depend on the position in the tree: number them in order of appearance.
  const ids = new Map();
  const stableIds = (text) =>
    text.replace(/_[rR]_[0-9a-zA-Z]*_(?:\d+_)?|«[rR][0-9a-z]*»/g, (id) => {
      if (!ids.has(id)) ids.set(id, `ID${ids.size + 1}`);
      return ids.get(id);
    });

  const lines = [];
  let depth = 0;
  for (const token of source.match(/<[^>]+>|[^<]+/g) ?? []) {
    if (!token.startsWith("<")) {
      const text = decode(token).replace(/[ \t\n\r]+/g, " ").replace(/© 20\d\d/, "© YEAR");
      if (text.trim()) lines.push("  ".repeat(depth) + "| " + text);
      continue;
    }
    if (/^<!doctype/i.test(token)) continue;
    const closing = token.startsWith("</");
    const name = token.match(/^<\/?([\w-]+)/)[1].toLowerCase();
    if (closing) { depth = Math.max(0, depth - 1); continue; }

    const attributes = [];
    for (const [, key, , value] of token.slice(name.length + 1).matchAll(/([^\s=/>"]+)(="([^"]*)")?/g)) {
      const attribute = key.toLowerCase();
      if (["nonce", "data-precedence", "data-dpl-id", "data-dgst", "crossorigin", "data-nimg"].includes(attribute)) continue;
      let text = decode(value ?? "");
      if (attribute === "class") {
        if (classes === "none") continue;
        text = [...new Set(text.split(/\s+/).filter(Boolean).map(localClass))].sort().join(" ");
        if (!text) continue;
      } else if (attribute === "style") {
        text = text.split(";").map((part) => part.trim()).filter(Boolean).sort().join("; ");
      } else text = cleanUrl(text);
      if (attribute === "srcset" || attribute === "imagesrcset") text = text.split(", ").map((part) => part.replace(/\S+/, (url) => cleanUrl(url))).join(", ");
      attributes.push(`${attribute}="${stableIds(text)}"`);
    }
    attributes.sort();
    const line = `<${name}${attributes.length ? " " + attributes.join(" ") : ""}>`;
    const asset = name === "link" && /rel="(preload|stylesheet|modulepreload)"/.test(line) && !/as="image"/.test(line);
    if (asset) continue;
    // React may print metadata in any order and place.
    if (["meta", "title", "link", "base"].includes(name)) head.push(line);
    else lines.push("  ".repeat(depth) + line);
    const empty = ["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr"].includes(name) || token.endsWith("/>");
    if (!empty) depth++;
  }
  const title = decode(html.match(/<title>([^<]*)/)?.[1] ?? "");
  return ["# head", `title: ${title}`, ...head.sort(), "", "# json-ld", ...jsonLd.sort(), "", "# body", ...lines].join("\n") + "\n";
}

async function mapLimit(items, limit, work) {
  const queue = [...items];
  await Promise.all(Array.from({ length: limit }, async () => { while (queue.length) await work(queue.shift()); }));
}

const fileOf = (address) => (address.replace(/^\//, "").replace(/[^\w.-]+/g, "__") || "index") + ".txt";

async function take() {
  const [baseArg, out] = args;
  const base = baseArg.replace(/\/$/, "");
  const classes = flags.classes ?? "local";
  // The server's own address and the site address of the build (canonical links, sitemap) both become {site}.
  const sitemap = await (await fetch(`${base}/sitemap.xml`, { signal: AbortSignal.timeout(30_000) })).text();
  const locations = [...sitemap.matchAll(/<loc>([^<]+)/g)].map((match) => new URL(match[1]));
  if (!locations.length) throw new Error("the sitemap is empty");
  const inSitemap = new Set(locations.map(({ pathname }) => pathname));
  const origins = [...new Set([base, locations[0].origin])];
  const sameSite = (text) => origins.reduce((result, origin) => result.split(origin).join("{site}"), text);
  let addresses;
  if (flags.urls) addresses = JSON.parse(readFileSync(path.join(flags.urls, "urls.json"), "utf8"));
  else {
    addresses = [...new Set([...locations.map(({ pathname }) => pathname), ...EXTRAS])];
  }
  if (flags.limit) addresses = addresses.slice(0, Number(flags.limit));
  rmSync(out, { recursive: true, force: true });
  mkdirSync(out, { recursive: true });
  let failed = 0;
  await mapLimit(addresses, Number(flags.concurrency ?? 8), async (address) => {
    const response = await fetch(base + address, { redirect: "manual", signal: AbortSignal.timeout(30_000), headers: { "user-agent": "labwell-snapshot" } });
    // A page of the sitemap must answer 200; nothing may fail with a server error.
    if (response.status >= 500 || (response.status !== 200 && inSitemap.has(address))) { failed++; console.error(`${response.status} ${address}`); }
    const type = response.headers.get("content-type") ?? "";
    const headers = KEPT_HEADERS.filter((name) => response.headers.has(name)).map((name) => {
      const value = response.headers.get(name);
      // "link" repeats the preloads; only canonical or alternate links matter.
      if (name === "link") return /rel="?(canonical|alternate)/.test(value) ? `${name}: ${value}` : "";
      return `${name}: ${sameSite(value)}`;
    }).filter(Boolean);
    let body;
    if (type.includes("text/html")) body = normaliseHtml(sameSite(await response.text()), { classes });
    else if (type.includes("json")) body = JSON.stringify(sortKeys(JSON.parse(sameSite(await response.text()))), null, 1) + "\n";
    else if (/text|xml/.test(type)) body = sameSite(await response.text()) + "\n";
    else body = `${(await response.arrayBuffer()).byteLength > 0 ? "binary" : "empty"}\n`;
    writeFileSync(path.join(out, fileOf(address)), `${address}\nstatus: ${response.status}\n${headers.join("\n")}\n\n${body}`);
  });
  writeFileSync(path.join(out, "urls.json"), JSON.stringify(addresses, null, 1));
  console.log(`${addresses.length} addresses → ${out}`);
  if (failed) process.exitCode = 1;
}

function diff() {
  const [before, after] = args;
  const max = Number(flags.max ?? 20);
  const names = [...new Set([before, after].flatMap((dir) => readdirSync(dir)))].filter((name) => name.endsWith(".txt")).sort();
  // The same change on many pages (header, footer) is shown once.
  const groups = new Map();
  for (const name of names) {
    const [a, b] = [before, after].map((dir) => path.join(dir, name));
    if (!existsSync(a) || !existsSync(b)) { groups.set(`only in ${existsSync(a) ? before : after}: ${name}`, [name]); continue; }
    if (readFileSync(a, "utf8") === readFileSync(b, "utf8")) continue;
    let text = "";
    try { execFileSync("diff", ["-U1", a, b], { encoding: "utf8", maxBuffer: 1 << 28 }); }
    catch (error) { text = error.stdout; }
    for (const hunk of text.split(/^@@.*@@.*$/m).slice(1)) {
      const key = hunk.split("\n").filter((line) => /^[+-]/.test(line)).map((line) => line[0] + line.slice(1).trim()).join("\n");
      groups.set(key, [...(groups.get(key) ?? []), name]);
    }
  }
  if (!groups.size) { console.log(`${names.length} files are the same`); return; }
  const sorted = [...groups].sort((x, y) => y[1].length - x[1].length);
  for (const [change, files] of sorted.slice(0, max)) {
    console.log(`\n== ${new Set(files).size} file(s): ${[...new Set(files)].slice(0, 3).join(", ")}${new Set(files).size > 3 ? ", …" : ""}`);
    console.log(change.split("\n").slice(0, 12).map((line) => line.slice(0, 300)).join("\n"));
  }
  const changed = new Set(sorted.flatMap(([, files]) => files)).size;
  console.log(`\n${changed} of ${names.length} files differ, ${sorted.length} different change(s)${sorted.length > max ? `, ${max} shown` : ""}`);
  process.exitCode = 1;
}

if (command === "take" && args.length === 2) await take();
else if (command === "diff" && args.length === 2) diff();
else { console.error("usage: node tools/snapshot.mjs take <base-url> <dir> [--urls dir] [--classes local|none] | diff <before> <after>"); process.exitCode = 2; }
