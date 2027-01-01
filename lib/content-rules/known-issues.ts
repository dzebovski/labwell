/**
 * Problems of the public pages that LabWell knows about and that wait for an answer. Each value is listed by
 * itself, so a new mistake of the same kind is still reported. A value that is no longer found is reported too:
 * delete it, and the list shrinks to nothing.
 */
import type { Finding, RuleId } from "./types.ts";

export type KnownIssue = {
  rule: RuleId;
  files: readonly string[];
  /** `Finding.value` of the accepted findings. */
  values: readonly string[];
  reason: string;
};

const bothLanguages = (folder: string) => [`content/${folder}/uk.json`, `content/${folder}/en.json`];

const photosAwaited = "LabWell has not sent the photos yet";
const nameAwaited = "the menu and the page use two names; LabWell chooses one";
const unitsAwaited = "English units in Ukrainian tables, docs/english-terms-for-review.md is with LabWell";
const testNamesAwaited = "the names repeat the list of Snibe; the correction waits for LabWell's yes";

export const knownIssues: readonly KnownIssue[] = [
  {
    rule: "lookalike",
    files: ["content/test-menus/snibe-clia-test-menu/tests.json"],
    values: [
      "2019-nCoV lgG", "2019-nCoV lgM", "lgE", "Toxo lgG", "Toxo lgM", "Rubella lgG", "Rubella lgM", "CMV lgG", "CMV lgM",
      "HSV-1/2 lgG", "HSV-1/2 lgM", "HSV-2 lgG", "EBV VCA lgG", "EBV VCA lgM", "EBV VCA lgA", "EBV EA lgG", "EBV EA lgA",
      "EBV NA lgG", "hs-cTnl", "*hs-cTnl", "β2 -MG",
    ],
    reason: testNamesAwaited,
  },
  {
    rule: "lookalike",
    files: ["content/test-menus/snibe-biochemistry-test-menu/tests.json"],
    values: ["Ca (Arsenazo Ⅲ)", "5´-NT", "Na +", "K +", "CI -", "*Li +"],
    reason: testNamesAwaited,
  },

  { rule: "name", files: bothLanguages("products/external-quality-control"), values: ["EQAS"], reason: nameAwaited },
  { rule: "name", files: bothLanguages("products/ih-500-next-system"), values: ["IH-500 NEXT System"], reason: nameAwaited },
  {
    rule: "name",
    files: bothLanguages("test-menus/snibe-biochemistry-test-menu"),
    values: ["Меню біохімічних тестів Snibe", "Snibe biochemistry test menu"],
    reason: nameAwaited,
  },
  { rule: "name", files: ["content/products/molecular-controls/uk.json"], values: ["Молекулярні контролі"], reason: nameAwaited },
  { rule: "name", files: ["content/products/chemistry-controls/en.json"], values: ["Chemistry quality controls"], reason: nameAwaited },
  { rule: "name", files: ["content/products/immunoassay-controls/en.json"], values: ["Immunoassay quality controls"], reason: nameAwaited },
  { rule: "name", files: ["content/products/infectious-disease-controls/en.json"], values: ["Infectious disease controls"], reason: nameAwaited },

  {
    rule: "units",
    files: [
      "content/products/chemistry-controls/uk.json",
      "content/products/d-100/uk.json",
      "content/products/liquichek-serum-indices/uk.json",
      "content/products/molecular-controls/uk.json",
      "content/groups/immunohematology-reagents/uk.json",
    ],
    values: ["mL"],
    reason: unitsAwaited,
  },
  { rule: "units", files: ["content/products/d-100/uk.json"], values: ["each"], reason: unitsAwaited },
  { rule: "units", files: ["content/products/molecular-controls/uk.json"], values: ["kits"], reason: unitsAwaited },

  {
    rule: "leftover",
    files: [
      ...bothLanguages("products/external-quality-control"),
      ...bothLanguages("groups/d-10-reagents"),
      ...bothLanguages("groups/d-100-reagents"),
      ...bothLanguages("groups/id-card-equipment"),
    ],
    values: ["[ФАСУВАННЯ НЕ ВКАЗАНО]"],
    reason: "the pack size is not known yet; the table shows an empty cell",
  },

  { rule: "photo", files: ["content/products/d-10/uk.json"], values: ["d-10"], reason: photosAwaited },
  { rule: "photo", files: ["content/products/external-quality-control/uk.json"], values: ["external-quality-control"], reason: photosAwaited },
  { rule: "photo", files: ["content/products/ih-500-next-system/uk.json"], values: ["ih-500-next-system"], reason: photosAwaited },
  {
    rule: "photo",
    files: ["content/groups/d-10-reagents/uk.json"],
    values: ["d-10-reagent-packs", "d-10-controls", "d-10-consumables"],
    reason: photosAwaited,
  },
  {
    rule: "photo",
    files: ["content/groups/d-100-reagents/uk.json"],
    values: ["d-100-cartridges", "d-100-buffers", "d-100-controls", "d-100-consumables"],
    reason: photosAwaited,
  },
  { rule: "photo", files: ["content/groups/id-card-equipment/uk.json"], values: ["saxo-id-reader-ii"], reason: photosAwaited },
  {
    rule: "photo",
    files: ["content/groups/immunohematology-reagents/uk.json"],
    values: [
      "blood-grouping-abo-d", "titration", "rh-k-phenotyping", "dat-testing", "antibody-screening", "miscellaneous-solutions",
      "ih-quality-control",
    ],
    reason: photosAwaited,
  },
  { rule: "photo", files: ["content/groups/unity/uk.json"], values: ["unity-real-time", "unity-next-peer-qc"], reason: photosAwaited },
];

/**
 * Splits the findings into the open ones and the accepted ones, and names what the list holds in vain.
 * @param unchecked files that are hidden or could not be read: nothing is known about their entries.
 */
export function applyKnownIssues(
  findings: readonly Finding[],
  known: readonly KnownIssue[],
  unchecked: ReadonlySet<string> = new Set(),
): { open: Finding[]; accepted: Finding[] } {
  const used = new Set<string>();
  const open: Finding[] = [];
  const accepted: Finding[] = [];
  for (const finding of findings) {
    const index = known.findIndex(
      (issue) => issue.rule === finding.rule && issue.files.includes(finding.file) && finding.value !== undefined && issue.values.includes(finding.value),
    );
    if (index < 0) {
      open.push(finding);
      continue;
    }
    accepted.push(finding);
    used.add(JSON.stringify([index, "value", finding.value]));
    used.add(JSON.stringify([index, "file", finding.file]));
  }
  known.forEach((issue, index) => {
    if (issue.files.some((file) => unchecked.has(file))) return;
    const stale = [
      ...issue.values.filter((value) => !used.has(JSON.stringify([index, "value", value]))),
      ...issue.files.filter((file) => !used.has(JSON.stringify([index, "file", file]))),
    ];
    for (const item of stale) {
      open.push({
        rule: issue.rule,
        level: "warning",
        file: "lib/content-rules/known-issues.ts",
        field: `entry ${index + 1}`,
        message: `"${item}" is no longer a problem (${issue.reason})`,
        fix: "Delete it from the list.",
      });
    }
  });
  return { open, accepted };
}
