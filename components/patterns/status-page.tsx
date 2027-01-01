import type { ReactNode } from "react";

import styles from "@/components/labwell-ui.module.css";

/**
 * A page that only says what happened and where to go: the 404 and the error screen.
 * Every page of the site carries both, so the layout is a few utilities instead of a stylesheet of its own.
 */
export function StatusPage({ title, text, children }: {
  title: string;
  text: ReactNode;
  /** Links and buttons. */
  children: ReactNode;
}) {
  return (
    <main className={styles.pageMain}>
      <section className={styles.pageHeading}>
        <h1 className={styles.pageTitle}>{title}</h1>
        <p className="mt-6 max-w-[45rem] text-(length:--text-body-lg-size) leading-(--text-body-lg-line) text-(--color-text-secondary)">
          {text}
        </p>
        <div className="mt-8 flex flex-wrap gap-3">{children}</div>
      </section>
    </main>
  );
}
