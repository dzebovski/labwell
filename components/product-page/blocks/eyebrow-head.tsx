import type { ReactNode } from "react";

import styles from "../product-page.module.css";
import t from "../templates.module.css";

/** Section heading of the group and overview pages: a small line above the h2, an optional note beside it. */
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
    <div className={t.head}>
      <div className={t.headCopy}>
        {eyebrow ? <span className={styles.eyebrow}>{eyebrow}</span> : null}
        <h2 id={id} className={styles.h2}>
          {title}
        </h2>
      </div>
      {aside}
    </div>
  );
}
