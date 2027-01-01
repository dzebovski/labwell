/** Price-list tables, figures that count something on the page, and the lists of tests. */
import { normalizePack } from "./quantities.ts";
import type { ContentFile, Finding, Locale } from "./types.ts";
import { childField, isRecord, quote, visibleTexts } from "./walk.ts";

type Row = { name: string; catalogNumber?: string; catalogNumbers?: string[]; packSize?: string };
type Table = { field: string; columns: string[]; rows: Row[] };

const isNote = (value: string) => /^\[.*\]$/u.test(value);

/** The order tables of a product or group page. The files passed their schema, so the shapes are known. */
export function tablesOf(file: ContentFile): Table[] {
  if (!isRecord(file.data)) return [];
  const { T6_items: items, G3_items: group } = file.data;
  const tables: Table[] = [];
  const add = (field: string, block: unknown) => {
    if (isRecord(block) && block.show === true) tables.push({ field, columns: block.columns as string[], rows: block.rows as Row[] });
  };
  add("T6_items", items);
  if (isRecord(group) && group.show === true) {
    (group.items as Record<string, unknown>[]).forEach((item, index) => add(`G3_items.items[${index}].ordering`, item.ordering));
  }
  return tables;
}

export function checkTables(files: readonly ContentFile[]): Finding[] {
  const findings: Finding[] = [];
  for (const file of files) {
    for (const { field, columns, rows } of tablesOf(file)) {
      const report = (place: string, message: string, fix: string) =>
        findings.push({ rule: "table", level: "error", file: file.file, field: place, message, fix });
      // One row with several numbers turns the table into "name, level 1, level 2…".
      const byLevel = rows.some((row) => row.catalogNumbers);
      const hasPacks = rows.some((row) => row.packSize && !isNote(row.packSize));

      rows.forEach((row, index) => {
        const place = `${field}.rows[${index}]`;
        if (byLevel && !row.catalogNumbers) {
          report(place, `row ${quote(row.name)} has no "catalogNumbers", so the page drops it`, 'Use "catalogNumbers" in every row of this table.');
        } else if (byLevel && row.catalogNumbers!.length !== columns.length - 1) {
          report(
            `${place}.catalogNumbers`,
            `row ${quote(row.name)} has ${row.catalogNumbers!.length} numbers, the table has ${columns.length - 1} columns for them`,
            "Give one catalogue number for each column after the name.",
          );
        } else if (!byLevel && !row.catalogNumber) {
          report(place, `row ${quote(row.name)} has no catalogue number`, 'Add "catalogNumber".');
        }
      });
      if (!byLevel && hasPacks && columns.length !== 3) {
        report(`${field}.columns`, `the table has ${columns.length} column headings and 3 columns of data`, "Give three headings: number, name, pack.");
      } else if (!byLevel && columns.length > 3) {
        report(`${field}.columns`, `the table has ${columns.length} column headings, the page shows at most 3 columns`, "Give two or three headings.");
      }
    }
  }
  return findings;
}

/** One catalogue number is one product: the same name and pack wherever it is listed. */
export function checkCatalogNumbers(files: readonly ContentFile[]): Finding[] {
  const findings: Finding[] = [];
  const known = new Map<string, { name: string; pack?: string; row: Row; file: string }>();
  // Public pages first: a hidden page is compared with them, not the other way round.
  for (const file of [...files].sort((a, b) => Number(a.hidden) - Number(b.hidden))) {
    const locale = file.locale as Locale;
    for (const { field, rows } of tablesOf(file)) {
      rows.forEach((row, index) => {
        if (!row.catalogNumber) return;
        const key = `${locale} ${row.catalogNumber}`;
        const pack = row.packSize && !isNote(row.packSize) ? normalizePack(row.packSize, locale) : undefined;
        const first = known.get(key);
        if (!first) {
          known.set(key, { name: row.name.trim().toLowerCase(), pack, row, file: file.file });
          return;
        }
        const report = (name: "name" | "packSize", value: string, other: string) =>
          findings.push({
            rule: "pack",
            level: "error",
            file: file.file,
            field: childField(`${field}.rows[${index}]`, name),
            value: row.catalogNumber,
            message: `catalogue number ${row.catalogNumber} is ${quote(value)} here and ${quote(other)} in ${first.file}`,
            fix: "Check the number with the manufacturer and write the same name and pack everywhere.",
          });
        if (row.name.trim().toLowerCase() !== first.name) report("name", row.name, first.row.name);
        if (pack && first.pack && pack !== first.pack) report("packSize", row.packSize!, first.row.packSize!);
      });
    }
  }
  return findings;
}

type TestGroup = { id: string; name: Record<Locale, string>; tests: { id: string; name: string }[] };

/** The list of tests: no test twice under two ids or twice in one group. */
export function checkTestList(files: readonly ContentFile[]): Finding[] {
  const findings: Finding[] = [];
  for (const file of files.filter(({ kind }) => kind === "tests")) {
    const idByName = new Map<string, string>();
    (file.data as { groups: TestGroup[] }).groups.forEach((group, groupIndex) => {
      const inGroup = new Set<string>();
      group.tests.forEach((test, index) => {
        const name = test.name.toLowerCase().replace(/\s+/gu, " ");
        const id = idByName.get(name);
        const where = inGroup.has(name) ? `is listed twice in the group "${group.name.en}"` : id && id !== test.id ? `has two ids, ${id} and ${test.id}` : undefined;
        if (where) {
          findings.push({
            rule: "duplicate",
            level: "error",
            file: file.file,
            field: `groups[${groupIndex}].tests[${index}]`,
            value: test.name,
            message: `the test ${quote(test.name)} ${where}`,
            fix: "Keep the test once in a group, with the same id in every group.",
          });
        }
        inGroup.add(name);
        idByName.set(name, id ?? test.id);
      });
    });
  }
  return findings;
}

const rowsOf = (file: ContentFile, index = 0) => tablesOf(file)[index]?.rows.length ?? 0;
const itemsOf = (file: ContentFile) => (file.data as { G3_items: { items?: Record<string, unknown>[] } }).G3_items.items ?? [];

/** Figures at the top of a page that count what the page lists below. Add a line when a page gets such a figure. */
const countedFacts: readonly { path: string; noun: RegExp; what: string; count: (file: ContentFile) => number }[] = [
  { path: "/products/external-quality-control", noun: /^(програм\p{L}*|programs)$/iu, what: "rows in the table", count: rowsOf },
  { path: "/products/inteliq", noun: /^(тип\p{L}*|types)$/iu, what: "rows in the table", count: rowsOf },
  { path: "/products/liquichek-serum-indices", noun: /^(позиці\p{L}*|items|products|positions)$/iu, what: "rows in the table", count: rowsOf },
  { path: "/products/id-card-equipment", noun: /^(прилад\p{L}*|instruments|devices)$/iu, what: "instruments below", count: (file) => itemsOf(file).length },
  {
    path: "/products/immunohematology-reagents",
    noun: /^(категор\p{L}*|categories)$/iu,
    what: "gel testing categories below",
    count: (file) => itemsOf(file).filter((item) => item.anchor !== "tube-testing").length,
  },
];

/** "22 групи", "114 тестів у меню": a figure that counts a list must match the list. */
export function checkCounts(files: readonly ContentFile[]): Finding[] {
  const findings: Finding[] = [];
  const report = (file: ContentFile, field: string, text: string, said: string, real: number, what: string) =>
    findings.push({
      rule: "count",
      level: "error",
      file: file.file,
      field,
      value: said,
      message: `the text says ${said}, and there are ${real} ${what}: ${quote(text)}`,
      fix: "Correct the figure in both languages, or restore what was removed from the list.",
    });

  const lists = new Map(files.filter(({ kind }) => kind === "tests").map((file) => [file.path, (file.data as { groups: TestGroup[] }).groups]));
  for (const file of files) {
    const groups = file.kind === "test-menu" ? lists.get(file.path) : undefined;
    if (groups) {
      const tests = new Set(groups.flatMap((group) => group.tests.map((test) => test.id))).size;
      const stats = (file.data as { C1_hero: { stats?: { value: string; label: string }[] } }).C1_hero.stats ?? [];
      const texts = [
        ...visibleTexts(file).filter(({ field }) => !field.includes("stats[")),
        ...stats.map((stat, index) => ({ field: `C1_hero.stats[${index}]`, value: `${stat.value} ${stat.label}` })),
      ];
      for (const { field, value } of texts) {
        for (const match of value.matchAll(/(?<![\p{N}.,])(\d+)[ \u00a0](груп\p{L}*|groups?|test groups?|тест\p{L}*|tests?)(?!\p{L})/giu)) {
          const isGroup = /груп|group/iu.test(match[2]);
          const real = isGroup ? groups.length : tests;
          if (Number(match[1]) !== real) report(file, field, value, match[1], real, isGroup ? "groups in tests.json" : "different tests in tests.json");
        }
      }
    }

    for (const fact of countedFacts) {
      if (fact.path !== file.path || !isRecord(file.data)) continue;
      const block = "T2_hero" in file.data ? "T2_hero" : "G1_hero";
      const hero = file.data[block] as { keyFacts?: { value: string; label: string }[] } | undefined;
      // The .ts entry of the page has the same path, but no such block.
      if (!hero) continue;
      const real = fact.count(file);
      hero.keyFacts?.forEach(({ value }, index) => {
        const [number, noun] = value.split(/[ \u00a0]/u);
        if (/^\d+$/.test(number) && noun && fact.noun.test(noun) && Number(number) !== real) {
          report(file, `${block}.keyFacts[${index}].value`, value, number, real, fact.what);
        }
      });
    }
  }
  return findings;
}
