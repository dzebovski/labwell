import assert from "node:assert/strict";
import test from "node:test";

import { brandNode, buildSiteJsonLd, organizationId, websiteId, type CompanyContact, type JsonLdNode } from "./jsonld-site.ts";
import { serializeJsonLd } from "./jsonld.ts";

const siteUrl = "https://labwell.com.ua";

function site(locale: "uk" | "en", contact?: CompanyContact) {
  const [script, ...rest] = buildSiteJsonLd({ siteUrl, locale, contact });
  assert.equal(rest.length, 0);
  assert.equal(script["@context"], "https://schema.org");
  const [organization, website] = script["@graph"] as JsonLdNode[];
  return { organization, website };
}

test("Organization: a stable @id, the approved description, the legal name and the address", () => {
  const { organization } = site("uk");

  assert.equal(organization["@type"], "Organization");
  assert.equal(organization["@id"], `${siteUrl}/#organization`);
  assert.equal(organization["@id"], organizationId(siteUrl));
  assert.equal(organization.name, "LabWell");
  assert.equal(organization.legalName, "ТОВ «ЛАБВЕЛЛ»");
  assert.equal(organization.alternateName, "LABWELL LLC");
  assert.equal(organization.url, `${siteUrl}/uk`);
  assert.equal(organization.logo, `${siteUrl}/logo_LABWELL.png`);
  assert.match(String(organization.description), /офіційний дистриб'ютор Snibe і Bio-Rad/);
  assert.match(String(site("en").organization.description), /official distributor of Snibe and Bio-Rad in Ukraine/);
  assert.deepEqual(organization.address, {
    "@type": "PostalAddress",
    streetAddress: "вул. Глибочицька, 40У",
    addressLocality: "Київ",
    postalCode: "04050",
    addressCountry: "UA",
  });
  // LabWell distributes the brands and does not own them.
  assert.equal(Object.hasOwn(organization, "brand"), false);
});

test("Organization: phone and e-mail only when they are real, the phone in the international form", () => {
  const { organization: empty } = site("uk", { phone: "[ТЕЛЕФОН]", email: "[EMAIL]" });
  for (const key of ["telephone", "email", "sameAs"]) assert.equal(Object.hasOwn(empty, key), false, key);

  const { organization } = site("en", { phone: "+38 (044) 000-00-00", email: "info@example.com" });
  assert.equal(organization.telephone, "+380440000000");
  assert.equal(organization.email, "info@example.com");
});

test("WebSite: one for both languages, at the root address", () => {
  const { website } = site("uk");

  assert.deepEqual(website, site("en").website);
  assert.equal(website["@type"], "WebSite");
  assert.equal(website["@id"], websiteId(siteUrl));
  assert.equal(website.url, `${siteUrl}/`);
  assert.equal(website.alternateName, "labwell.com.ua");
  assert.deepEqual(website.inLanguage, ["uk", "en"]);
  assert.deepEqual(website.publisher, { "@id": `${siteUrl}/#organization` });
});

test("serialization cannot close the script tag", () => {
  const email = "a</script><script>alert(1)</script>@x.ua";
  const text = serializeJsonLd(site("uk", { email }).organization);

  assert.equal(text.includes("<"), false);
  assert.equal(JSON.parse(text).email, email);
});

test("an unknown brand is an error, not an entity without an address", () => {
  assert.throws(() => brandNode(siteUrl, "Acme"), /unknown brand "Acme"/);
});
