import assert from "node:assert/strict";
import test from "node:test";

import { z } from "zod";

import { checkSite } from "./check.ts";
import { entry, page, places, site } from "./fixtures.ts";
import type { KnownIssue } from "./known-issues.ts";
import { checkSchema } from "./schema.ts";

const claim = { lead: "ISO 13485" };
const pages = (hidden: boolean) => [entry("x8", { hidden }), page("x8", "uk", claim, { hidden }), page("x8", "en", claim, { hidden })];

test("findings of a hidden page are counted and become errors when it is made public", () => {
  const hidden = checkSite(site(pages(true)), [], []);
  assert.deepEqual([hidden.errors.length, hidden.hidden.length], [0, 2]);
  const live = checkSite(site(pages(false)), [], []);
  assert.deepEqual([live.errors.length, live.hidden.length], [2, 0]);
});

const known = (values: string[]): KnownIssue[] => [
  { rule: "forbidden", files: ["content/products/x8/uk.json", "content/products/x8/en.json"], values, reason: "waits for an answer" },
];

test("a known issue is accepted, and an entry that matches nothing is named", () => {
  const accepted = checkSite(site(pages(false)), [], known(["ISO"]));
  assert.deepEqual([accepted.errors.length, accepted.warnings.length, accepted.accepted.length], [0, 0, 2]);
  const stale = checkSite(site(pages(false)), [], known(["ISO", "298"]));
  assert.match(stale.warnings[0].message, /"298" is no longer a problem/);
  // Nothing is known about a hidden page, so its entries stay.
  assert.deepEqual(checkSite(site(pages(true)), [], known(["298"])).warnings, []);
});

test("schema errors name the field in plain words", () => {
  const schema = z.strictObject({ hero: z.strictObject({ h1: z.string().trim().min(1), items: z.array(z.string()).min(1) }) });
  const findings = checkSchema("uk.json", { hero: { h1: " ", items: [], ledd: "x" } }, schema);
  assert.deepEqual(places(findings).sort(), ["schema hero", "schema hero.h1", "schema hero.items"]);
  assert.match(findings.find(({ field }) => field === "hero")!.message, /unknown field: ledd/);
  assert.match(checkSchema("uk.json", { hero: { items: ["a"] } }, schema)[0].message, /missing/);
});
