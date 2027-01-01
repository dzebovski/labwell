/** Runs every rule. A hidden page does not fail the check: its findings are counted until the page is made public. */
import { applyKnownIssues, knownIssues, type KnownIssue } from "./known-issues.ts";
import { checkLinks, checkRedirects } from "./links.ts";
import { checkContacts, checkPhotos, checkRegistry, checkSeo } from "./pages.ts";
import { checkParity } from "./parity.ts";
import { checkCatalogNumbers, checkCounts, checkTables, checkTestList } from "./tables.ts";
import { checkTexts } from "./texts.ts";
import type { Finding, Site } from "./types.ts";

export type Report = {
  errors: Finding[];
  warnings: Finding[];
  /** Accepted in `known-issues.ts`. */
  accepted: Finding[];
  /** Findings of hidden pages: errors once the page is public. */
  hidden: Finding[];
};

export function checkSite(site: Site, loadFindings: readonly Finding[] = [], known: readonly KnownIssue[] = knownIssues): Report {
  const { files } = site;
  const findings = [
    ...loadFindings,
    ...checkParity(files),
    ...checkLinks(site),
    ...checkRedirects(site),
    ...checkTexts(files),
    ...checkSeo(files),
    ...checkRegistry(site),
    ...checkPhotos(site),
    ...checkTables(files),
    ...checkCatalogNumbers(files),
    ...checkTestList(files),
    ...checkCounts(files),
    ...checkContacts(files),
  ];
  const hiddenFiles = new Set(files.filter((file) => file.hidden).map((file) => file.file));
  const isHidden = (finding: Finding) => hiddenFiles.has(finding.file);

  const unchecked = new Set([...hiddenFiles, ...loadFindings.map((finding) => finding.file)]);
  const { open, accepted } = applyKnownIssues(findings.filter((finding) => !isHidden(finding)), known, unchecked);
  return {
    errors: open.filter((finding) => finding.level === "error"),
    warnings: open.filter((finding) => finding.level === "warning"),
    accepted,
    hidden: findings.filter(isHidden),
  };
}
