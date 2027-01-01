import { ChevronDown } from "lucide-react";

import type { ProductPageModel } from "@/lib/site-content/model";

import styles from "../product-page.module.css";
import { Section, SectionHead, TableCaption } from "./shared";

function SpecRows({ rows, caption }: { rows: Array<{ label: string; value: string }>; caption: string }) {
  return (
    <table className={`${styles.table} ${styles.specsTable}`}>
      <TableCaption>{caption}</TableCaption>
      <tbody>
        {rows.map((row) => (
          <tr key={row.label}>
            <th scope="row">{row.label}</th>
            <td>{row.value}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function Specs({
  specs,
  labels,
}: {
  specs: NonNullable<ProductPageModel["specs"]>;
  labels: { fullTechnicalData: string };
}) {
  return (
    <Section id="specs" labelledBy="specs-title" className={styles.split}>
      <SectionHead
        id="specs-title"
        title={specs.h2}
        aside={specs.caption ? <span className={styles.caption}>{specs.caption}</span> : undefined}
      />
      <div className={styles.splitBody}>
        <div className={`${styles.card} ${styles.specsCard}`}>
          <SpecRows rows={specs.rows} caption={specs.h2} />
        </div>
        {specs.fullRows ? (
          // Native <details>: the full table is in the HTML while collapsed and needs no client JS.
          <details className={styles.fullData}>
            <summary className={styles.fullDataSummary}>
              {labels.fullTechnicalData}
              <ChevronDown className={styles.chevron} size={18} aria-hidden="true" />
            </summary>
            <div className={styles.fullDataBody}>
              <SpecRows rows={specs.fullRows} caption={`${specs.h2}. ${labels.fullTechnicalData}`} />
            </div>
          </details>
        ) : null}
      </div>
    </Section>
  );
}
