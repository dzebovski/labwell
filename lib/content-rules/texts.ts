/** Rules about the words themselves: claims LabWell does not make, editor's notes, letters of the wrong alphabet. */
import type { ContentFile, Finding, RuleId } from "./types.ts";
import { isTechnical, quote, stringsOf, type TextAt } from "./walk.ts";

type Pattern = { pattern: RegExp; what: string; fix: string };

const letter = "\\p{L}\\p{N}";
const word = (source: string) => new RegExp(`(?<![${letter}])(?:${source})(?![${letter}])`, "iu");

const people =
  "(?:співробітник|працівник|фахівц|спеціаліст|інженер|менеджер|експерт|консультант)\\p{L}*|(?:employees|staff|specialists|engineers|managers|experts|professionals|people on (?:the|our) team)";

const forbidden: readonly Pattern[] = [
  {
    pattern: word(
      "за (?:даними|інформацією|твердженням|заявою) (?:\\p{L}+[- ])?(?:виробник\\p{L}*|Snibe|Bio-Rad)|(?:заявлен\\p{L}+|вказан\\p{L}+|наведен\\p{L}+) виробник\\p{L}*|" +
        "(?:according to|as (?:stated|specified|reported|claimed) by|stated by|per) (?:the )?(?:manufacturer|Snibe|Bio-Rad)|manufacturer['’]?s? (?:data|specifications?|claims?)",
    ),
    what: "the text refers to the manufacturer's data, which LabWell asked not to write",
    fix: "State the fact itself, without naming its source.",
  },
  {
    pattern: word("ISO|ІСО"),
    what: "ISO is mentioned, and the site makes no ISO claims",
    fix: "Remove the ISO claim.",
  },
  {
    pattern: new RegExp(`(?<![\\p{N}.,-])\\d+\\+?[ \\u00a0](?:\\p{L}+[ \\u00a0]){0,2}(?:${people})(?!\\p{L})`, "iu"),
    what: "the text says how many people work at the company",
    fix: "Describe what the team does, without the number of people.",
  },
  {
    pattern: /(?:команд\p{L}+|team) (?:із |з |of )(?:понад |більш ніж |over |more than )?\d+/iu,
    what: "the text says how many people work at the company",
    fix: "Describe what the team does, without the number of people.",
  },
  {
    // Not a part of 1 298, 2,298 or a catalogue number.
    pattern: /(?<![\p{N}.,-])(?<!\p{N}[ \u00a0\u202f])298(?![\p{N}-])/u,
    what: "298 is the number of rows in the test list, not of parameters",
    fix: "Write 278 (параметрів / parameters).",
  },
];

const leftovers: readonly Pattern[] = [
  {
    // `[label](/address)` is a link.
    pattern: /\[[^\]]+\](?!\()/u,
    what: "a note in square brackets; the site hides the whole row, question or block that contains it",
    fix: "Write the real value, or remove the note.",
  },
  {
    pattern: /(?<![\p{L}\p{N}])(?:TBD|TBC|XXX)(?![\p{L}\p{N}])/u,
    what: "an unfinished text",
    fix: "Write the final text.",
  },
  {
    pattern: word("todo|fixme|lorem ipsum|placeholder|чернетка|заглушка|дописати|текст буде|coming later"),
    what: "a note of an editor in a visible text",
    fix: "Write the final text.",
  },
];

const englishUnits = /(?<=\d[ \u00a0]?)(mL|ml|µL|μL|L|mm|cm|nm|kg|each|units?|kits?|tests?|vials?|pcs)(?!\p{L})/u;

function textFinding(rule: RuleId, file: ContentFile, text: TextAt, message: string, fix: string, value: string): Finding {
  return { rule, level: "error", file: file.file, field: text.field, message: `${message}: ${quote(text.value)}`, fix, value };
}

function checkWords(file: ContentFile, text: TextAt): Finding[] {
  const findings: Finding[] = [];
  const apply = (rule: RuleId, patterns: readonly Pattern[]) => {
    for (const { pattern, what, fix } of patterns) {
      const match = pattern.exec(text.value);
      if (match) findings.push(textFinding(rule, file, text, what, fix, match[0]));
    }
  };
  apply("forbidden", forbidden);
  apply("leftover", leftovers);
  return findings;
}

/** Latin and Cyrillic letters look alike (c/с, H/Н, i/і), but search and Ctrl+F do not find the mixed word. */
function checkLetters(file: ContentFile, text: TextAt): Finding[] {
  const findings: Finding[] = [];
  const mixed = (text.value.match(/[\p{L}\p{N}]+/gu) ?? []).filter((item) => /\p{Script=Latin}/u.test(item) && /\p{Script=Cyrillic}/u.test(item));
  for (const item of mixed) {
    const cyrillic = [...item].filter((char) => /\p{Script=Cyrillic}/u.test(char)).join("");
    findings.push(
      textFinding("lookalike", file, text, `"${item}" mixes two alphabets (Cyrillic letters in it: ${cyrillic})`, "Retype the word in one alphabet.", item),
    );
  }
  if (/[\u200b-\u200d\u2060\ufeff\u00ad]/u.test(text.value)) {
    findings.push(textFinding("lookalike", file, text, "the text holds an invisible character", "Retype the text instead of pasting it.", "invisible"));
  }
  return findings;
}

/** Names of tests come from the manufacturer's list, where I, subscripts and minus signs were lost. */
const misspelledTest: readonly Pattern[] = [
  { pattern: /lg[GMAE]|Tnl|^CI(?![\p{L}])/u, what: 'small "l" and capital "I" are mixed up', fix: "Write IgG, IgM, IgA, IgE, cTnI, Cl. Keep the id: links depend on it." },
  { pattern: /\s[+)]|\s-\S|\s-$|[\u2160-\u217f´]/u, what: "a space or a character that does not belong in the name", fix: "Write Na+, β2-MG, 5'-NT, III. Keep the id: links depend on it." },
];

function checkTestName(file: ContentFile, text: TextAt): Finding[] {
  const mistake = misspelledTest.find(({ pattern }) => pattern.test(text.value));
  return mistake ? [textFinding("lookalike", file, text, `the test name is misspelt, ${mistake.what}`, mistake.fix, text.value)] : [];
}

export function checkTexts(files: readonly ContentFile[]): Finding[] {
  return files.flatMap((file) =>
    stringsOf(file).flatMap((text): Finding[] => {
      const isTestName = file.kind === "tests" && /tests\[\d+\]\.name$/.test(text.field);
      const latinOnly = isTechnical(text.key) || isTestName;
      const findings: Finding[] = [];

      if (!text.value.trim() && !isTechnical(text.key) && text.key !== "messagePrefill") {
        findings.push({ rule: "schema", level: "error", file: file.file, field: text.field, message: "the text is empty", fix: "Write the text, or remove the field if it is optional." });
      }
      if (latinOnly && /\p{Script=Cyrillic}/u.test(text.value)) {
        findings.push(textFinding("lookalike", file, text, "a Cyrillic letter in a code, address or test name", "Retype it with Latin letters.", text.value));
      }
      if (isTestName) findings.push(...checkTestName(file, text));
      if (isTechnical(text.key)) return findings;

      findings.push(...checkWords(file, text), ...(latinOnly ? [] : checkLetters(file, text)));
      // A note in brackets is reported above; a language calls itself by its own name.
      if (text.locale === "en" && !/\[[^\]]+\]/.test(text.value) && !text.field.startsWith("languageSwitcher.")) {
        const cyrillic = /\p{Script=Cyrillic}{2,}/u.exec(text.value);
        if (cyrillic) findings.push(textFinding("language", file, text, "Ukrainian words in an English text", "Translate them.", cyrillic[0]));
      }
      // Names in price lists are the manufacturer's: "D-10 Rack Adapter, 12 mm".
      if (text.locale === "uk" && !/rows\[\d+\]\.name$/.test(text.field)) {
        const unit = englishUnits.exec(text.value);
        if (unit) {
          findings.push({
            ...textFinding("units", file, text, `English "${unit[0]}" in a Ukrainian text`, "Write мл, мкл, мм, шт., набори, тести.", unit[0]),
            level: "warning",
          });
        }
      }
      return findings;
    }),
  );
}
