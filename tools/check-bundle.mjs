#!/usr/bin/env node
/**
 * Checks the finished production build: server-only code must not reach the browser.
 *
 *   npm run build && node tools/check-bundle.mjs      exit code 1 and the names of the files when it does
 */
import { existsSync, readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

/** What may not be in a browser file, by text that survives minification. */
const FORBIDDEN = [
  { what: "zod (validation belongs to the server)", marks: ["ZodError", "unrecognized_keys"] },
  { what: "the e-mail service", marks: ["api.resend.com", "RESEND_API_KEY"] },
];

const root = fileURLToPath(new URL("../.next/static", import.meta.url));
const files = existsSync(root) ? readdirSync(root, { recursive: true }).filter((name) => name.endsWith(".js")) : [];
if (!files.length) {
  console.error("no browser files in .next/static: run the production build first");
  process.exit(1);
}

let bad = 0;
for (const name of files) {
  const code = readFileSync(path.join(root, name), "utf8");
  for (const { what, marks } of FORBIDDEN) {
    if (!marks.some((mark) => code.includes(mark))) continue;
    bad++;
    console.error(`${name} (${Math.round(code.length / 1024)} KB) contains ${what}`);
  }
}
if (bad) process.exitCode = 1;
else console.log(`${files.length} browser files: no server-only code`);
