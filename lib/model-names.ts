/**
 * Words that stay on one line: a word with the model number after it ("MAGLUMI X8", "Biossays 240")
 * and a name with a hyphen ("Bio-Rad", "D-10", "IH-500"). Punctuation next to them belongs to the match.
 */
const UNBREAKABLE = /[^ ]+(?: (?=[A-Z]*\d)[^ ]+)+|[^ ]*\b(?:Bio-Rad\b|[A-Z]{1,3}-\d)[^ ]*/g;

export type TitlePart = { text: string; unbreakable: boolean };

/**
 * Splits a title into plain text and names that stay on one line. The characters are never changed:
 * the parts joined together are the title, so a name can be found, copied and quoted as it is written.
 */
export function splitModelNames(title: string): TitlePart[] {
  const parts: TitlePart[] = [];
  let end = 0;
  for (const match of title.matchAll(UNBREAKABLE)) {
    if (match.index > end) parts.push({ text: title.slice(end, match.index), unbreakable: false });
    parts.push({ text: match[0], unbreakable: true });
    end = match.index + match[0].length;
  }
  if (end < title.length) parts.push({ text: title.slice(end), unbreakable: false });
  return parts;
}
