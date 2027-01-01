import assert from "node:assert/strict";
import test from "node:test";

// Next's testing tools expect the globals of its server; this import has to be the first of them.
import "next/dist/server/node-environment-baseline.js";
import testing from "next/experimental/testing/server.js";
import { NextRequest } from "next/server";

import { config, proxy } from "../proxy.ts";

const origin = "https://labwell.com.ua";
const location = (path: string, cookie = "") =>
  proxy(new NextRequest(`${origin}${path}`, { headers: { cookie } })).headers.get("location");

test("an address without a language gets one, and keeps its query", () => {
  assert.equal(location("/"), `${origin}/uk`);
  assert.equal(location("/products/d-10?utm_source=x"), `${origin}/uk/products/d-10?utm_source=x`);
  assert.equal(location("/contacts", "labwell-locale=en"), `${origin}/en/contacts`);
  assert.equal(location("/contacts", "labwell-locale=xx"), `${origin}/uk/contacts`);
  assert.equal(location("/ukraine"), `${origin}/uk/ukraine`, "only a whole segment is a language");
});

test("an address with a language passes", () => {
  for (const path of ["/uk", "/en/products/d-10"]) assert.equal(location(path), null, path);
});

test("/design passes in development; elsewhere it is an unknown address like any other", (t) => {
  assert.equal(location("/design"), `${origin}/uk/design`);
  const { NODE_ENV } = process.env;
  t.after(() => Object.assign(process.env, { NODE_ENV }));
  Object.assign(process.env, { NODE_ENV: "development" });
  assert.equal(location("/design"), null);
});

test("files and Vercel's own paths do not reach the proxy", () => {
  const reached = (url: string) => testing.unstable_doesMiddlewareMatch({ config, url });
  for (const url of [
    "/robots.txt", "/sitemap.xml", "/llms.txt", "/_next/static/chunks/main.js", "/products/d-10/main.webp",
    "/_vercel/insights/view", "/149e9513-01fa-4fb0-aad4-566afd725d1b/2d206a39-8ed7-437e-a3be-862e0f06eea3/report",
  ]) assert.equal(reached(url), false, url);
  for (const url of ["/", "/uk", "/products/d-10"]) assert.equal(reached(url), true, url);
});
