import assert from "node:assert/strict";
import test from "node:test";

import { page, site } from "./fixtures.ts";
import { checkLinks, checkRedirects } from "./links.ts";

const check = (href: string) =>
  checkLinks(
    site([page("x8", "uk", { link: { href }, T4_specs: { show: true } }), page("x6", "uk"), page("x10", "uk", {}, { hidden: true })], {
      redirects: new Map([["/products/x10", "/products/x8"]]),
      hasPublicFile: (file) => file === "/price.pdf",
    }),
  )[0];

test("links to pages, sections, files and other sites that exist", () => {
  for (const href of ["#contact", "#specs", "/products/x6", "/products/x6#contact", "/", "/price.pdf", "https://www.snibe.com/a.pdf", "mailto:a@b.ua", "tel:+380441234567"]) {
    assert.equal(check(href), undefined, href);
  }
});

test("links that lead nowhere", () => {
  assert.match(check("/products/x33").message, /no such page/);
  assert.match(check("#items").message, /this page has no such section/);
  assert.match(check("/products/x6#specs").message, /\/products\/x6 has no such section/);
  assert.match(check("/uk/products/x6").message, /names the language/);
  assert.match(check("/other.pdf").message, /no file/);
  assert.match(check("products/x6").message, /not an address/);
});

test("a link to a hidden page names the page to use instead", () => {
  assert.match(check("/products/x10").fix, /\/products\/x8/);
});

test("only https, mailto and tel lead to other sites", () => {
  for (const href of ["javascript:alert(1)", "http://www.snibe.com", "//evil.example", "data:text/html,x", "https://"]) {
    assert.match(check(href).message, /not allowed/, href);
  }
});

test("a link inside a text and the target of a redirect are checked too", () => {
  const shared = { file: "content/shared/uk.json", kind: "shared", locale: "uk", hidden: false, data: { consent: "Згода з [політикою](/privasy)." } } as const;
  assert.equal(checkLinks(site([shared]))[0].value, "/privasy");
  assert.equal(checkRedirects(site([], { redirects: new Map([["/old", "/gone"]]) }))[0].field, "/old");
});
