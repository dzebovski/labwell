/** Text kept in English on a Ukrainian page. On the English pages `lang="en"` only repeats the page's language. */
export function isLatin(text: string) {
  return !/\p{Script=Cyrillic}/u.test(text);
}

/**
 * `lang` of a catalog name that reads as a phrase ("Enzyme Test and Cold Agglutinins"), WCAG 3.1.2.
 * Plain names of products and tests need no mark.
 */
export function phraseLang(name: string) {
  return isLatin(name) && /\b(?:and|for|with)\b/.test(name) ? "en" : undefined;
}
