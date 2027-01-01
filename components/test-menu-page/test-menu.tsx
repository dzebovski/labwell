import type { CSSProperties } from "react";

import { TestMenuIcon } from "@/components/ui/test-menu-icon";
import type { MenuGroup } from "@/lib/site-content/model";

import styles from "./test-menu-page.module.css";

/** Anchor of a category; clinical pages, the JSON-LD and old links use it. */
const anchorOf = (group: MenuGroup) => `group-${group.id}`;

/** Splits the categories between two columns of similar height, keeping their order inside a column. */
function toColumns(groups: MenuGroup[]) {
  const columns = [0, 1].map(() => ({ height: 0, items: [] as Array<{ group: MenuGroup; order: number }> }));
  groups.forEach((group, order) => {
    const column = columns[1].height < columns[0].height ? columns[1] : columns[0];
    column.items.push({ group, order });
    // Rows of tests plus the heading and the gap, which take about 2.3 rows.
    column.height += Math.ceil(group.tests.length / 2) + 2.3;
  });
  return columns.map((column) => column.items);
}

/** Index of the categories: three columns of links with icons. */
export function TestMenuIndex({ groups, title }: { groups: MenuGroup[]; title: string }) {
  return (
    <nav className={styles.index} aria-labelledby="test-menu-index-title">
      <h2 id="test-menu-index-title" className={styles.indexTitle}>
        {title}
      </h2>
      <ul className={styles.indexList}>
        {groups.map((group) => (
          <li key={group.id} className={styles.indexItem}>
            <a href={`#${anchorOf(group)}`} className={styles.indexLink}>
              <TestMenuIcon groupId={group.id} />
              {group.name}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/**
 * Every category with all of its tests, in the server HTML. A test that belongs to several
 * categories stands in each of them, so tests are addressed by `data-test`, not by `id`
 * (see TestMenuTarget for links to one test).
 */
export function TestMenu({ groups }: { groups: MenuGroup[] }) {
  return (
    <div className={styles.groups}>
      {toColumns(groups).map((column, index) => (
        <div key={index} className={styles.column}>
          {column.map(({ group, order }) => (
            <section
              key={group.id}
              id={anchorOf(group)}
              className={styles.group}
              // On phones the two columns merge into one, in the original order.
              style={{ "--order": order } as CSSProperties}
              aria-labelledby={`${anchorOf(group)}-title`}
            >
              <h2 id={`${anchorOf(group)}-title`} className={styles.groupTitle}>
                <TestMenuIcon groupId={group.id} size={30} strokeWidth={1.6} />
                {group.name}
              </h2>
              <ul className={styles.tests}>
                {group.tests.map((test) => (
                  <li key={test.id} data-test={test.id} className={styles.test}>
                    {test.name}
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      ))}
    </div>
  );
}
