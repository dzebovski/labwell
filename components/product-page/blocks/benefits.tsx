import type { CSSProperties } from "react";

import type { ProductPageModel } from "@/lib/site-content/model";

import styles from "../product-page.module.css";
import { Section, SectionHead } from "./shared";

/** Columns split by lines: three per row for 3, 5 and 6 benefits, two for 2 and 4, full width for one. */
export function Benefits({ benefits }: { benefits: NonNullable<ProductPageModel["benefits"]> }) {
  const count = benefits.items.length;
  const columns = count === 1 ? 1 : count === 2 || count === 4 ? 2 : 3;

  return (
    <Section labelledBy="benefits-title">
      <SectionHead id="benefits-title" title={benefits.h2} />
      <ul className={styles.benefitGrid} style={{ "--cols": columns } as CSSProperties}>
        {benefits.items.map((item) => (
          <li key={item.h3} className={styles.benefit}>
            <h3 className={styles.h3}>{item.h3}</h3>
            <p className={styles.benefitText}>{item.text}</p>
          </li>
        ))}
      </ul>
    </Section>
  );
}
