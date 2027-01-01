import Image from "next/image";

import { PhotoNeeded } from "@/components/patterns/photo-needed";

import styles from "../templates.module.css";

/**
 * A photo that fills its (relatively positioned) parent, or a frame that names the photo to find
 * when the file has not been added yet. The parent decides the frame and the proportions.
 */
export function Photo({
  src,
  alt,
  sizes,
  firstScreen,
  decorative,
}: {
  src?: string;
  alt: string;
  sizes: string;
  /** One of several photos on the first screen: it loads right away. All others wait until they are near the screen. */
  firstScreen?: boolean;
  /** The photo repeats a name printed next to it: empty alt, hidden from screen readers. */
  decorative?: boolean;
}) {
  return src ? (
    <Image src={src} alt={decorative ? "" : alt} fill sizes={sizes} loading={firstScreen ? "eager" : "lazy"} className={styles.photo} />
  ) : (
    <PhotoNeeded name={alt} />
  );
}
