import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { fileURLToPath } from "node:url";
import test from "node:test";
import { promisify } from "node:util";

/** next.config.ts reads the environment when it loads, so each case runs in its own process with Next's own matcher. */
type Env = { NODE_ENV?: string; NEXT_PUBLIC_SITE_URL?: string; VERCEL?: string; VERCEL_ENV?: string; VERCEL_PROJECT_PRODUCTION_URL?: string };
type Request = { url: string; headers?: Record<string, string> };
type Answer = { status: number; location: string | null; robots: string | null; csp: string };

const script = `
  await import("next/dist/server/node-environment-baseline.js");
  const [{ default: nextConfig }, testing] = await Promise.all([import("./next.config.ts"), import("next/experimental/testing/server.js")]);
  const answers = [];
  for (const request of JSON.parse(process.argv[1])) {
    const { status, headers } = await testing.default.unstable_getResponseFromNextConfig({ ...request, nextConfig });
    answers.push({ status, location: headers.get("location"), robots: headers.get("x-robots-tag"), csp: headers.get("content-security-policy") });
  }
  console.log(JSON.stringify({ answers, pageExtensions: nextConfig.pageExtensions }));
`;

async function load(env: Env, requests: Request[] = []) {
  const { stdout } = await promisify(execFile)(
    process.execPath,
    ["--disable-warning=MODULE_TYPELESS_PACKAGE_JSON", "--import", "./tools/test-loader.mjs", "--input-type=module", "-e", script, JSON.stringify(requests)],
    { cwd: fileURLToPath(new URL("../", import.meta.url)), env: { PATH: process.env.PATH, NODE_ENV: "production", ...env } as NodeJS.ProcessEnv },
  );
  return JSON.parse(stdout) as { answers: Answer[]; pageExtensions: string[] };
}

const open = "https://labwell.com.ua";
const closed = "https://labwell.vercel.app";
const production = { VERCEL: "1", VERCEL_ENV: "production" };
const today: Env = { ...production, VERCEL_PROJECT_PRODUCTION_URL: "labwell.vercel.app" };
const launched: Env = { ...production, VERCEL_PROJECT_PRODUCTION_URL: "labwell.com.ua", NEXT_PUBLIC_SITE_URL: open };

test("before the launch the test host serves the site itself", async () => {
  const { answers } = await load(today, [{ url: `${closed}/uk/products/d-10` }, { url: `${closed}/uk/products/gel-testing` }]);
  assert.deepEqual([answers[0].status, answers[0].location, answers[0].robots], [200, null, null]);
  assert.equal(answers[1].location, `${closed}/uk/products/immunohematology-reagents#gel-testing`);
});

test("after the launch the other hosts lead to the same path of the real domain", async () => {
  const { answers } = await load(launched, [
    { url: `${closed}/uk/products/d-10?utm_source=x` },
    { url: "https://www.labwell.com.ua/" },
    { url: `${closed}/uk/products/gel-testing` },
    { url: `${open}/uk/products/d-10` },
  ]);
  assert.deepEqual(answers.map(({ status, location }) => [status, location]), [
    [308, `${open}/uk/products/d-10?utm_source=x`],
    [308, `${open}/`],
    [308, `${open}/uk/products/gel-testing`],
    [200, null],
  ]);
});

test("an open tab on the old host can still send the form and load its files", async () => {
  const { answers } = await load(launched, [
    { url: `${closed}/uk/contacts`, headers: { "next-action": "abc" } },
    { url: `${closed}/_next/static/chunks/main.js` },
  ]);
  assert.deepEqual(answers.map(({ status }) => status), [200, 200]);
});

test("only the real domain may be indexed: previews and generated addresses answer noindex", async () => {
  const preview = { VERCEL: "1", VERCEL_ENV: "preview", VERCEL_PROJECT_PRODUCTION_URL: "labwell.com.ua" };
  const url = "https://labwell-abc123-team.vercel.app/uk";
  const [live, closedPreview, openPreview] = await Promise.all([
    load(launched, [{ url: `${open}/uk` }, { url }]),
    load(preview, [{ url }]),
    load({ ...preview, NEXT_PUBLIC_SITE_URL: open }, [{ url }]),
  ]);
  assert.deepEqual(live.answers.map(({ robots }) => robots), [null, "noindex"]);
  assert.equal(closedPreview.answers[0].robots, "noindex");
  assert.equal(openPreview.answers[0].robots, "noindex");
});

test("a variable that does not fit the domains stops the production build", async () => {
  const withDomain = { ...production, VERCEL_PROJECT_PRODUCTION_URL: "labwell.com.ua" };
  await Promise.all([
    assert.rejects(load({ NEXT_PUBLIC_SITE_URL: "https://www.labwell.com.ua" }), /NEXT_PUBLIC_SITE_URL is "https:\/\/www/),
    assert.rejects(load({ NEXT_PUBLIC_SITE_URL: "labwell.com.ua" }), /NEXT_PUBLIC_SITE_URL is "labwell/),
    assert.rejects(load({ ...today, NEXT_PUBLIC_SITE_URL: open }), /not connected to the Vercel project/),
    assert.rejects(load(withDomain), /NEXT_PUBLIC_SITE_URL is not set/),
    // Closed on purpose while the domain is being prepared; an empty value and a final slash are harmless.
    load({ ...withDomain, NEXT_PUBLIC_SITE_URL: closed }),
    load({ ...today, NEXT_PUBLIC_SITE_URL: "" }),
    load({ ...launched, NEXT_PUBLIC_SITE_URL: `${open}/` }),
  ]);
});

test("the content policy is enforced, and only previews allow the Vercel toolbar", async () => {
  const request = [{ url: `${open}/uk` }];
  const [live, preview, development] = await Promise.all([
    load(launched, request),
    load({ VERCEL: "1", VERCEL_ENV: "preview" }, request),
    load({ NODE_ENV: "development" }, request),
  ]);
  const { csp } = live.answers[0];
  for (const rule of ["default-src 'self'", "script-src 'self' 'unsafe-inline'", "connect-src 'self'", "form-action 'self'", "frame-ancestors 'none'", "base-uri 'none'", "upgrade-insecure-requests"]) {
    assert.ok(csp.split("; ").includes(rule), rule);
  }
  assert.doesNotMatch(csp, /https:|wss:|unsafe-eval/);
  assert.match(preview.answers[0].csp, /script-src [^;]*https:\/\/vercel\.live/);
  assert.match(development.answers[0].csp, /'unsafe-eval'/);
  assert.doesNotMatch(development.answers[0].csp, /upgrade-insecure-requests/);
});

test("the design samples are a route only in development", async () => {
  const [live, development] = await Promise.all([load(today), load({ NODE_ENV: "development" })]);
  assert.deepEqual(live.pageExtensions, ["tsx", "ts"]);
  assert.ok(development.pageExtensions.includes("dev.tsx"));
});
