import { Info } from "lucide-react";

import { ContentLink, TableCaption } from "@/components/ui/section";
import shared from "@/components/ui/shared.module.css";
import { phraseLang } from "@/lib/phrase-lang";
import type { ItemsModel } from "@/lib/site-content/model";

import styles from "./order-table.module.css";

function Catalog({ number }: { number?: string }) {
  return number ? <span className={styles.chip}>{number}</span> : <span aria-hidden="true">—</span>;
}

/** The card with the order table: shared by the product page (T6) and the products of a group page (G3). */
export function OrderTable({ items, caption }: { items: ItemsModel; caption: string }) {
  return (
    <div className={`${shared.card} ${styles.tableCard}`}>
      {items.layout === "matrix" ? (
        // Explicit roles keep the table semantics when CSS turns rows into stacked cards on phones.
        <table className={`${styles.itemsTable} ${styles.matrix}`} role="table">
          <TableCaption>{caption}</TableCaption>
          <thead role="rowgroup">
            <tr role="row">
              {items.columns.map((column) => (
                <th key={column} scope="col" role="columnheader">
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody role="rowgroup">
            {items.rows.map((row) => (
              <tr key={row.name} role="row">
                <th scope="row" role="rowheader">
                  <span className={styles.rowName} lang={phraseLang(row.name)}>{row.name}</span>
                  {row.nameUk ? <span className={styles.rowNameSub}>{row.nameUk}</span> : null}
                </th>
                {row.catalogNumbers.map((number, index) => (
                  <td key={number} role="cell" data-label={items.columns[index + 1]}>
                    <Catalog number={number} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <table className={`${styles.itemsTable} ${styles.list}`} role="table">
          <TableCaption>{caption}</TableCaption>
          <thead role="rowgroup">
            <tr role="row">
              {items.columns.map((column) => (
                <th key={column} scope="col" role="columnheader">
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody role="rowgroup">
            {items.rows.map((row, index) => (
              <tr key={`${row.catalogNumber ?? row.name}-${index}`} role="row">
                <td role="cell">
                  <Catalog number={row.catalogNumber} />
                </td>
                <th scope="row" role="rowheader">
                  <span className={styles.rowName} lang={phraseLang(row.name)}>{row.name}</span>
                </th>
                {items.columns.length > 2 ? (
                  <td role="cell" className={styles.packSize}>{row.packSize ?? <span aria-hidden="true">—</span>}</td>
                ) : null}
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {items.footnote || items.cta ? (
        <div className={shared.tableFoot}>
          {items.footnote ? (
            <span className={shared.footnote}>
              <Info size={16} aria-hidden="true" />
              {items.footnote}
            </span>
          ) : null}
          {items.cta ? <ContentLink link={items.cta} /> : null}
        </div>
      ) : null}
    </div>
  );
}
