import { ContentLink, Section, SectionHead } from "@/components/ui/section";
import shared from "@/components/ui/shared.module.css";
import type { ProductPageModel } from "@/lib/site-content/model";

import styles from "./labwell.module.css";

/** "What LabWell does": the same on every page. */
export function Labwell({ labwell }: { labwell: NonNullable<ProductPageModel["labwell"]> }) {
  return (
    <Section labelledBy="labwell-title" className={shared.split}>
      <SectionHead id="labwell-title" title={labwell.h2} />
      <div className={shared.splitBody}>
        <dl className={`${shared.card} ${styles.labwellList}`}>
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
