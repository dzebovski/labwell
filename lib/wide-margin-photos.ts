/** Square Snibe photos with wide empty margins around the instrument: they are shown closer. */
const wideMargins = new Set(
  ["maglumi-x3", "maglumi-x6", "maglumi-x8", "biossays-240-plus", "biossays-c8"].map((slug) => `/products/${slug}/main.webp`),
);

export function hasWideMargins(src: string) {
  return wideMargins.has(src);
}
