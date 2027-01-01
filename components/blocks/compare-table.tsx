import Link from "next/link";
import { Info } from "lucide-react";

import { EyebrowHead } from "@/components/ui/eyebrow-head";
import { Photo } from "@/components/ui/photo";
import { Section, TableCaption } from "@/components/ui/section";
import shared from "@/components/ui/shared.module.css";
import type { CompareModel } from "@/lib/site-content/compare";

import styles from "./compare-table.module.css";

/**
 * Model comparison (G2 on a series page, C2.2 on an overview).
 * From 48rem a real table: the first column (the metric) stays in place if the table has to scroll
 * inside its card. Below that each row becomes a card (the model name is printed in front of
 * every value), so the page never scrolls sideways. Roles are explicit to keep the table
 * semantics when CSS turns the rows into blocks.
 */
export function CompareTable({
  compare,
  id,
  labels,
}: {
  compare: CompareModel;
  id: string;
  labels: { corner: string };
}) {
  const titleId = `${id}-title`;
  return (
    <Section id={id} labelledBy={titleId}>
      <EyebrowHead
        id={titleId}
        eyebrow={compare.eyebrow}
        title={compare.h2}
        aside={compare.caption ? <span className={shared.caption}>{compare.caption}</span> : undefined}
      />

      <div className={`${shared.card} ${styles.compareCard}`}>
        <div className={styles.compareScroll} role="region" aria-labelledby={titleId} tabIndex={0}>
          <table
            className={styles.compare}
            role="table"
            style={{ "--cols": compare.columns.length } as React.CSSProperties}
          >
            <TableCaption>{compare.h2}</TableCaption>
            <thead role="rowgroup">
              <tr role="row">
                <th scope="col" role="columnheader" className={styles.compareCorner}>
                  <span className="sr-only">{labels.corner}</span>
                </th>
                {compare.columns.map((column) => (
                  <th key={column.title} scope="col" role="columnheader" className={styles.compareHead}>
                    {column.href ? (
                      <Link href={column.href} className={styles.compareModel}>
                        <ColumnHead column={column} />
                      </Link>
                    ) : (
                      <span className={styles.compareModel}>
                        <ColumnHead column={column} />
                      </span>
                    )}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody role="rowgroup">
              {compare.rows.map((row) => (
                <tr key={row.label} role="row">
                  <th scope="row" role="rowheader" className={styles.compareLabel}>
                    {row.label}
                    {row.detail ? <span className={styles.compareDetail}>{row.detail}</span> : null}
                  </th>
                  {row.cells.map((cell, index) => (
                    <td
                      key={compare.columns[index].title}
                      role="cell"
                      className={styles.compareCell}
                      data-label={compare.columns[index].title}
                      data-missing={cell.missing ? "true" : undefined}
                    >
                      <span className={styles.compareValue}>{cell.text}</span>
                      {cell.ratio !== undefined ? (
                        <span className={styles.bar} aria-hidden="true">
                          <span className={styles.barFill} style={{ width: `${Math.max(4, Math.round(cell.ratio * 100))}%` }} />
                        </span>
                      ) : null}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {compare.footnote ? (
          <div className={shared.tableFoot}>
            <span className={shared.footnote}>
              <Info size={16} aria-hidden="true" />
              {compare.footnote}
            </span>
          </div>
        ) : null}
      </div>
    </Section>
  );
}

function ColumnHead({ column }: { column: CompareModel["columns"][number] }) {
  return (
    <>
      <span className={styles.comparePhoto}>
        <Photo src={column.imageSrc} alt={column.imageAlt} sizes="(min-width: 64rem) 12vw, 25vw" decorative />
      </span>
      <span className={styles.compareName}>{column.title}</span>
    </>
  );
}
