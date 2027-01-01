import type { ReactNode } from "react";

import styles from "./shared.module.css";

/** Section heading with a small line above the h2, an optional note beside it. */
export function EyebrowHead({
  id,
  eyebrow,
  title,
  aside,
}: {
  id: string;
  eyebrow?: string;
  title: ReactNode;
  aside?: ReactNode;
}) {
  return (
    <div className={styles.eyebrowHead}>
      <div className={styles.eyebrowHeadCopy}>
        {eyebrow ? <span className={styles.eyebrow}>{eyebrow}</span> : null}
        <h2 id={id} className={styles.h2}>
          {title}
        </h2>
      </div>
      {aside}
    </div>
  );
}
