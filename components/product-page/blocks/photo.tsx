import Image from "next/image";

import { PhotoNeeded } from "@/components/patterns/photo-needed";

import styles from "../templates.module.css";

/** Square Snibe photos with wide empty margins around the instrument: they are shown closer. */
const wideMargins = new Set(
  ["maglumi-x3", "maglumi-x6", "maglumi-x8", "biossays-240-plus", "biossays-c8"].map((slug) => `/products/${slug}/main.webp`),
);

export function hasWideMargins(src: string) {
  return wideMargins.has(src);
}

/**
 * A photo that fills its (relatively positioned) parent, or a frame that names the photo to find
 * when the file has not been added yet. The parent decides the frame and the proportions.
 */
export function Photo({
  src,
  alt,
  sizes,
  priority,
  decorative,
}: {
  src?: string;
  alt: string;
  sizes: string;
  priority?: boolean;
  /** The photo repeats a name printed next to it: empty alt, hidden from screen readers. */
  decorative?: boolean;
}) {
  return src ? (
    <Image src={src} alt={decorative ? "" : alt} fill sizes={sizes} priority={priority} className={styles.photo} />
  ) : (
    <PhotoNeeded name={alt} />
  );
}
