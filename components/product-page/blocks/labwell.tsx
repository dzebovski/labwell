import type { ProductPageModel } from "@/lib/site-content/model";

import styles from "../product-page.module.css";
import { ContentLink, Section, SectionHead } from "./shared";

export function Labwell({ labwell }: { labwell: NonNullable<ProductPageModel["labwell"]> }) {
  return (
    <Section labelledBy="labwell-title" className={styles.split}>
      <SectionHead id="labwell-title" title={labwell.h2} />
      <div className={styles.splitBody}>
        <dl className={`${styles.card} ${styles.labwellList}`}>
          {labwell.items.map((item) => (
            <div key={item.title} className={styles.labwellItem}>
              <dt>{item.title}</dt>
              <dd>{item.text}</dd>
            </div>
          ))}
        </dl>
        {labwell.link ? <ContentLink link={labwell.link} /> : null}
      </div>
    </Section>
  );
}
