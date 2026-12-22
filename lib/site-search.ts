/**
 * Site search: matching rules of the mockup V13-S1…S8. Pure functions that run in the browser over
 * the small index of `/{locale}/search-index` (built by `site-search-index.ts`).
 */

/** Query parameter of a link to one test: `/test-menus/{slug}?test={id}`. */
export const TEST_PARAM = "test";
/** Window event: show the test of the current address again (its link was followed a second time). */
export const TEST_TARGET_EVENT = "labwell:show-test";

/** Result groups, in the order they are shown. */
export const searchKinds = ["product", "test", "section"] as const;
export type SearchKind = (typeof searchKinds)[number];

export type SearchItem = {
  kind: SearchKind;
  name: string;
  /** Line under the name: "Immunoassay · Snibe". */
  sub: string;
  /** Shown after `sub` but not searched: the test menu a test belongs to. */
  place?: string;
  href: string;
  /** Short figure on the right: "up to 600 tests/h". */
  fact?: string;
  image?: string;
  /** Text that is searched but not shown. */
  keywords?: string;
  /** Offered before anything is typed: directions and brands. */
  quick?: true;
};

/** What the server sends. Tests are packed: there are hundreds of them. */
export type SearchIndex = {
  items: SearchItem[];
  menus: Array<{
    name: string;
    href: string;
    groups: string[];
    /** [id, name, ...indexes in `groups`] */
    tests: Array<[string, string, ...number[]]>;
  }>;
};

export function unpackIndex(index: SearchIndex): SearchItem[] {
  return [
    ...index.items,
    ...index.menus.flatMap((menu) =>
      menu.tests.map(([id, name, ...groups]): SearchItem => ({
        kind: "test",
        name,
        sub: groups.map((group) => menu.groups[group]).join(", "),
        place: menu.name,
        href: `${menu.href}?${TEST_PARAM}=${id}`,
      })),
    ),
  ];
}

/* ---------- Normalized text ---------- */

/** Lower-case text with single spaces for hyphens and spaces, and the source position of every character. */
type Folded = { text: string; at: number[] };

function fold(value: string): Folded {
  let text = "";
  const at: number[] = [];
  // The manufacturer's list has "lgG" and "cTnl" with a small L in place of the capital I.
  const source = value.toLowerCase().replace(/\blg(?=[gmae]\b)/g, "ig").replace(/tnl\b/g, "tni");
  for (let index = 0; index < source.length; index += 1) {
    const char = source[index];
    if (/[’'ʼ*]/.test(char)) continue;
    if (/[\s-]/.test(char)) {
      if (text && !text.endsWith(" ")) {
        text += " ";
        at.push(index);
      }
      continue;
    }
    text += char;
    at.push(index);
  }
  return text.endsWith(" ") ? { text: text.slice(0, -1), at: at.slice(0, -1) } : { text, at };
}

const withoutSpaces = ({ text, at }: Folded): Folded => ({
  text: text.replaceAll(" ", ""),
  at: at.filter((_, index) => text[index] !== " "),
});

/* ---------- What the visitor could have meant ---------- */

const latinKeys = "qwertyuiop[]asdfghjkl;'zxcvbnm,.";
const cyrillicKeys = "йцукенгшщзхїфівапролджєячсмитьбю";
const toLatinKeys: Record<string, string> = {
  ...Object.fromEntries([...cyrillicKeys].map((char, index) => [char, latinKeys[index]])),
  ы: "s",
  э: "'",
  ъ: "]",
};
const toCyrillicKeys = Object.fromEntries([...latinKeys].map((char, index) => [char, cyrillicKeys[index]]));

/** Cyrillic spelling of Latin names: «маглумі», «тсх». */
const sounds: Record<string, string> = {
  а: "a", б: "b", в: "v", г: "g", ґ: "g", д: "d", е: "e", є: "ie", ж: "zh", з: "z", и: "y", і: "i", ї: "i",
  й: "i", к: "k", л: "l", м: "m", н: "n", о: "o", п: "p", р: "r", с: "s", т: "t", у: "u", ф: "f", х: "h",
  ц: "c", ч: "ch", ш: "sh", щ: "sh", ь: "", ю: "iu", я: "ia", ы: "y", э: "e", ё: "e", ъ: "",
};

/** Cyrillic letters that look like Latin ones: «СА 125», «НВsAg». */
const lookalikes: Record<string, string> = {
  а: "a", в: "b", с: "c", е: "e", н: "h", і: "i", к: "k", м: "m", о: "o", р: "p", т: "t", х: "x", у: "y",
};

const translate = (value: string, map: Record<string, string>) =>
  [...value].map((char) => map[char] ?? char).join("");

/** The query as typed, then the wrong keyboard layout (both ways), Cyrillic spelling and look-alike letters. */
export function queryVariants(query: string): string[] {
  const typed = query.toLowerCase().trim();
  const variants = [
    typed,
    translate(typed, toLatinKeys),
    translate(typed, toCyrillicKeys),
    translate(typed, sounds),
    translate(typed, lookalikes),
  ].map((variant) => fold(variant).text);
  return [...new Set(variants)].filter(Boolean);
}

/* ---------- Matching ---------- */

export type SearchMatch = {
  item: SearchItem;
  /** Part of the name to highlight: [start, end). Absent when only the other text matched. */
  mark?: [number, number];
};

type Prepared = { item: SearchItem; name: Folded; compact: Folded; compactStarts: Set<number>; rest: string };

function prepare(item: SearchItem): Prepared {
  const name = fold(item.name);
  const compactStarts = new Set<number>();
  let length = 0;
  for (let index = 0; index < name.text.length; index += 1) {
    if (name.text[index] === " ") continue;
    if (index === 0 || name.text[index - 1] === " ") compactStarts.add(length);
    length += 1;
  }
  return {
    item,
    name,
    compact: withoutSpaces(name),
    compactStarts,
    rest: fold(`${item.keywords ?? ""} ${item.sub}`).text,
  };
}

const markOf = ({ at }: Folded, start: number, length: number): [number, number] => [
  at[start],
  at[start + length - 1] + 1,
];

type Hit = { score: number; mark?: [number, number] };

function startsWord(haystack: string, text: string): boolean {
  for (let at = haystack.indexOf(text); at >= 0; at = haystack.indexOf(text, at + 1)) {
    if (at === 0 || !/[\p{L}\p{N}]/u.test(haystack[at - 1])) return true;
  }
  return false;
}

/** 5 — the whole name, 4 — its beginning, 3 — beginning of a word, 2 — inside a word, 1 — the other text. */
function matchText({ name, compact, compactStarts, rest }: Prepared, text: string): Hit | undefined {
  let start = name.text.indexOf(text);
  if (start >= 0) {
    // Prefer the beginning of a word: "ca" in "Calcitonin … CA".
    const wordStart = [...name.text].findIndex(
      (_, index) => (index === 0 || /[ (/]/.test(name.text[index - 1])) && name.text.startsWith(text, index),
    );
    if (wordStart >= 0) start = wordStart;
    const score = start === 0 ? (name.text === text ? 5 : 4) : wordStart >= 0 ? 3 : 2;
    return { score, mark: markOf(name, start, text.length) };
  }
  // "d100", "biorad", "hba1c": the same letters without the spaces, from the beginning of a word.
  const joined = text.replaceAll(" ", "");
  if (joined.length > 2) {
    for (const begin of compactStarts) {
      if (compact.text.startsWith(joined, begin)) {
        return { score: begin === 0 ? 4 : 3, mark: markOf(compact, begin, joined.length) };
      }
    }
    // Beginnings of words only: "ast" must not find "fast".
    if (startsWord(rest, text)) return { score: 1 };
  }
  return undefined;
}

function collect(prepared: Prepared[], match: (entry: Prepared) => Hit | undefined) {
  return prepared
    .flatMap((entry, order) => {
      const hit = match(entry);
      return hit ? [{ item: entry.item, mark: hit.mark, score: hit.score, order }] : [];
    })
    .sort((a, b) => b.score - a.score || a.order - b.order);
}

/** Prepares the index once and returns the search function. */
export function createSearch(items: SearchItem[]): (query: string) => SearchMatch[] {
  const prepared = items.map(prepare);

  return (query) => {
    const variants = queryVariants(query);
    if (variants.length === 0) return [];

    // The query as typed wins; the guesses compete with each other by their best match.
    const typed = collect(prepared, (entry) => matchText(entry, variants[0]));
    let best = typed;
    if (typed.length === 0) {
      for (const variant of variants.slice(1)) {
        const found = collect(prepared, (entry) => matchText(entry, variant));
        if ((found[0]?.score ?? 0) > (best[0]?.score ?? 0)) best = found;
      }
    }

    // "maglumi аналізатор": every word is found somewhere in the same item.
    const words = query.trim().split(/\s+/);
    if (best.length === 0 && words.length > 1) {
      const wordVariants = words.map(queryVariants).filter((list) => list.length > 0);
      best = collect(prepared, (entry) => {
        const hits: Hit[] = [];
        for (const list of wordVariants) {
          const hit = list.map((variant) => matchText(entry, variant)).find((candidate) => candidate);
          if (!hit) return undefined;
          hits.push(hit);
        }
        return hits.length > 0
          ? { score: Math.min(...hits.map((hit) => hit.score)), mark: hits.find((hit) => hit.mark)?.mark }
          : undefined;
      });
    }

    return best.map(({ item, mark }) => (mark ? { item, mark } : { item }));
  };
}

/* ---------- Groups on screen ---------- */

export const GROUP_LIMIT = 5;

export type SearchGroup = { kind: SearchKind; matches: SearchMatch[]; hidden: number };

/** Groups in the fixed order, five rows each unless the visitor expanded the group. */
export function groupMatches(matches: SearchMatch[], expanded: ReadonlySet<SearchKind> = new Set()): SearchGroup[] {
  return searchKinds.flatMap((kind) => {
    const all = matches.filter((match) => match.item.kind === kind);
    if (all.length === 0) return [];
    const shown = expanded.has(kind) ? all : all.slice(0, GROUP_LIMIT);
    return [{ kind, matches: shown, hidden: all.length - shown.length }];
  });
}
