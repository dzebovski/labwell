import type { CSSProperties } from "react";

import { ArrowDown } from "lucide-react";
import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { EyebrowHead } from "@/components/ui/eyebrow-head";
import { Photo } from "@/components/ui/photo";
import { keepModelNames, Section } from "@/components/ui/section";
import shared from "@/components/ui/shared.module.css";
import type { GroupPageModel } from "@/lib/site-content/group-model";

import styles from "./group-sections.module.css";

/** Columns of the section cards: up to five in a row, without a lonely last card where possible. */
function sectionColumns(count: number) {
  if (count <= 5) return count;
  if (count % 4 === 0 || count === 7) return 4;
  return count % 5 === 0 ? 5 : 3;
}

/** G2 for a page of lines: cards that lead to the sub-sections below. */
export function GroupSections({ sections }: { sections: NonNullable<GroupPageModel["sections"]> }) {
  // Photos only when most cards have one: a row of empty frames says nothing.
  const showPhotos = sections.items.filter((item) => item.imageSrc).length * 2 > sections.items.length;
  return (
    <Section id="lines" labelledBy="lines-title">
      <EyebrowHead id="lines-title" eyebrow={sections.eyebrow} title={keepModelNames(sections.h2)} />
      <ul className={styles.sectionGrid} style={{ "--count": sectionColumns(sections.items.length) } as CSSProperties}>
        {sections.items.map((item) => (
          <li key={item.anchor}>
            <Link href={item.href} className={styles.sectionCard}>
              {showPhotos ? (
                <span className={styles.sectionPhoto}>
                  <Photo src={item.imageSrc} alt={item.imageAlt ?? item.title} sizes="(min-width: 64rem) 22rem, 90vw" decorative />
                </span>
              ) : null}
              <span className={styles.sectionBody}>
                {item.eyebrow ? <span className={shared.eyebrow}>{item.eyebrow}</span> : null}
                {/* h3 is reserved for the sub-sections below: the card title is a styled span inside the link. */}
                <span className={styles.sectionTitle}>
                  {item.title}
                  <ArrowDown size={18} aria-hidden="true" />
                </span>
                <span className={styles.sectionText}>{item.text}</span>
                {item.status ? <Badge>{item.status}</Badge> : null}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </Section>
  );
}
