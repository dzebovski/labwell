import assert from "node:assert/strict";
import test from "node:test";

import { buildLlmsTxt } from "./llms.ts";
import { isHiddenPath } from "../content/hidden.ts";
import { categories } from "./catalog.ts";
import { isRedirectedPath } from "./legacy-redirects.ts";
import { listGroupSlugs, listOverviewSlugs, listProductSlugs, listTestMenuSlugs } from "./site-content/load.ts";

const siteUrl = "https://labwell.com.ua";
const text = buildLlmsTxt(siteUrl);
const links = [...text.matchAll(/^- \[([^\]]+)\]\((\S+)\): (.+)$/gm)].map(([, title, url, description]) => ({
  title,
  url,
  description,
}));

test("llms.txt follows the llmstxt.org shape: H1, summary quote, H2 sections of links", () => {
  assert.match(text, /^# LabWell\n\n> LabWell — офіційний дистриб'ютор Snibe і Bio-Rad в Україні/);
  assert.match(text, /\n> LabWell is an official distributor of Snibe and Bio-Rad in Ukraine/);
  assert.ok(text.endsWith("\n") && !text.endsWith("\n\n"));
  assert.equal(text.match(/^# /gm)?.length, 1);
  // After the title only H2 sections: the same six in each language.
  assert.equal(text.match(/^## .+ \(українська\)$/gm)?.length, 6);
  assert.equal(text.match(/^## .+ \(English\)$/gm)?.length, 6);
  assert.equal(/^#{3,} /m.test(text), false);
});

test("the company section gives the legal name, the address and the contacts of the footer", () => {
  assert.match(text, /## Компанія \(українська\)\n\nТОВ «ЛАБВЕЛЛ», 04050, м\. Київ, вул\. Глибочицька, 40У\. Телефон: \+38 \(067\) 405-71-25\. E-mail: \S+@\S+\n\n- \[/);
  assert.match(text, /## Company \(English\)\n\nLABWELL LLC, 40U Hlybochytska St\., Kyiv, 04050, Ukraine\. Phone: \+38 \(067\) 405-71-25\. E-mail: \S+@\S+\n\n- \[/);
  assert.equal(/\[[А-ЯA-Z ]+\](?!\()/.test(text), false, "no editorial placeholder");
});

test("every live page with content is listed in both languages", () => {
  const paths = [
    "/about",
    "/services",
    "/contacts",
    "/brands/snibe",
    "/brands/bio-rad",
    ...categories.map(({ path }) => path),
    ...listProductSlugs().map((slug) => `/products/${slug}`),
    ...listGroupSlugs().map((slug) => `/products/${slug}`),
    ...listOverviewSlugs().map((slug) => `/products/${slug}`),
    ...listTestMenuSlugs().map((slug) => `/test-menus/${slug}`),
  ].filter((path) => !isRedirectedPath(path));
  assert.ok(paths.length >= 25);

  for (const path of paths) {
    for (const locale of ["uk", "en"]) {
      assert.ok(links.some((link) => link.url === `${siteUrl}/${locale}${path}`), `${locale}${path}`);
    }
  }
  assert.equal(links.length, paths.length * 2);
});

test("links are absolute, unique, have a short description and never point at a redirect", () => {
  assert.equal(new Set(links.map((link) => link.url)).size, links.length);
  for (const link of links) {
    assert.ok(link.url.startsWith(`${siteUrl}/`), link.url);
    assert.ok(link.description.length > 40, link.url);
    assert.equal(link.title.endsWith("LabWell"), false, link.title);
    const path = link.url.replace(/^https:\/\/labwell\.com\.ua\/(?:uk|en)/, "");
    assert.equal(isRedirectedPath(path) || isHiddenPath(path), false, link.url);
    // A starred test is only announced by the manufacturer: it must not look available.
    assert.equal(link.description.includes("*"), false, link.url);
  }
  // Specific pages that used to be separate addresses now live on group pages.
  assert.equal(/\/products\/gel-testing(?![\w-])/.test(text), false);
});
