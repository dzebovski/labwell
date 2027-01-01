import type { ReactNode } from "react";

import { Breadcrumbs, type CrumbLabels } from "@/components/patterns/breadcrumbs";
import type { Trail } from "@/lib/breadcrumbs";

import styles from "./page-heading.module.css";

type PageHeadingProps = {
  trail: Trail;
  crumbLabels: CrumbLabels;
  title: string;
  children: ReactNode;
};

/** A page of lists: breadcrumbs, H1 and the blocks below it. */
export function PageHeading({ trail, crumbLabels, title, children }: PageHeadingProps) {
  return (
    <main className={styles.pageMain}>
      <section className={styles.pageHeading}>
        <Breadcrumbs trail={trail} labels={crumbLabels} />
        <h1 className={styles.pageTitle}>{title}</h1>
        <div className={styles.listing}>{children}</div>
      </section>
    </main>
  );
}
