/**
 * Checks the texts, links and figures of the site: `npm run content:check`.
 * Says which file and field is wrong and how to fix it. Exit code 1 when there are errors; warnings do not fail.
 * `--hidden` also lists the findings of hidden pages (content/hidden.ts): they become errors once a page is public.
 */
import path from "node:path";

import type { Finding } from "../lib/content-rules/types.ts";

const root = path.resolve(import.meta.dirname, "..");
// lib/site-content/load.ts looks for content/ in the working directory.
process.chdir(root);

function print(title: string, findings: readonly Finding[]) {
  if (!findings.length) return;
  console.log(`\n${title}`);
  for (const [file, group] of Map.groupBy(findings, (finding) => finding.file)) {
    console.log(`\n  ${file}`);
    for (const { field, message, fix } of group) {
      console.log(`    ${field ? `${field}: ` : ""}${message}`);
      console.log(`      Fix: ${fix}`);
    }
  }
}

const count = (number: number, noun: string) => `${number} ${noun}${number === 1 ? "" : "s"}`;

/** Imported here, because the registries of content/ throw while loading when they contradict each other. */
async function loadRules() {
  try {
    const [{ checkSite }, { readSite }] = await Promise.all([
      import("../lib/content-rules/check.ts"),
      import("../lib/content-rules/read-site.ts"),
    ]);
    return { checkSite, readSite };
  } catch (error) {
    console.log("ERROR: the .ts files of content/ cannot be loaded, so nothing else was checked.\n");
    // A syntax error names the file and the line above the stack trace.
    console.log(error instanceof Error ? (error.stack ?? error.message).split(/\n\s+at /)[0] : String(error));
    console.log("\nFix: correct the file named above, then run the check again.");
    process.exit(1);
  }
}

const { checkSite, readSite } = await loadRules();
const { site, findings } = readSite(root);
const report = checkSite(site, findings);
const hiddenPages = new Set(site.files.filter((file) => file.hidden).map((file) => file.path)).size;

print("ERRORS", report.errors);
print("WARNINGS", report.warnings);
if (process.argv.includes("--hidden")) print("HIDDEN PAGES", report.hidden);

console.log(
  `\n${count(site.files.length, "file")} checked: ${count(report.errors.length, "error")}, ${count(report.warnings.length, "warning")}, ` +
    `${count(report.accepted.length, "known issue")} (lib/content-rules/known-issues.ts).`,
);
console.log(`${count(hiddenPages, "hidden page")}: ${count(report.hidden.length, "finding")} to settle before they go public (--hidden lists them).`);
if (report.errors.length) process.exitCode = 1;
