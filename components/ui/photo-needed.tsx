import { ImageIcon } from "lucide-react";

import styles from "./photo-needed.module.css";

/**
 * ТИМЧАСОВО: прибрати перед передачею клієнту (docs/CLEANUP-BEFORE-HANDOVER.md).
 *
 * Stands in for a photo that the content does not have yet and names the photo to find.
 * Fills its relatively positioned parent. The words "photo needed" are in the CSS, by page language.
 */
export function PhotoNeeded({ name }: { name: string }) {
  return (
    <span className={styles.frame}>
      <ImageIcon size={28} strokeWidth={1.4} aria-hidden="true" />
      <span className={styles.label} />
      <span className={styles.name}>{name}</span>
    </span>
  );
}
