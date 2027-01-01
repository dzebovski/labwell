import type { ReactNode } from "react";

import { LabLink } from "@/components/ui/primitives";
import { splitModelNames } from "@/lib/model-names";
import type { LinkModel } from "@/lib/site-content/model";

import styles from "../product-page.module.css";

export function Section({
  id,
  labelledBy,
  className,
  children,
}: {
  id?: string;
  labelledBy: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      aria-labelledby={labelledBy}
      className={[styles.section, className].filter(Boolean).join(" ")}
    >
      {children}
    </section>
  );
}

/**
 * Product names stay on one line in a heading: the space before a model number does not break ("MAGLUMI X8"),
 * nor does the hyphen of "Bio-Rad", "D-10" or "IH-500". Only CSS does it, so the text stays as it is written.
 * Not `white-space: nowrap`: Chrome then gives up `text-wrap: balance` for the whole heading.
 */
export function keepModelNames(title: string): ReactNode {
  return splitModelNames(title).map(({ text, unbreakable }, index) =>
    unbreakable ? (
      <span key={index} className="inline-block">
        {text}
      </span>
    ) : (
      text
    ),
  );
}

/** Text kept in English on a Ukrainian page. On the English pages `lang="en"` only repeats the page's language. */
export function isLatin(text: string) {
  return !/\p{Script=Cyrillic}/u.test(text);
}

/**
 * `lang` of a catalog name that reads as a phrase ("Enzyme Test and Cold Agglutinins"), WCAG 3.1.2.
 * Plain names of products and tests need no mark.
 */
export function phraseLang(name: string) {
  return isLatin(name) && /\b(?:and|for|with)\b/.test(name) ? "en" : undefined;
}

/** The name of a table for screen readers and search engines; on screen the heading above says the same. */
export function TableCaption({ children }: { children: string }) {
  return <caption className="sr-only">{children}</caption>;
}

export function SectionHead({
  id,
  title,
  aside,
}: {
  id: string;
  title: string;
  aside?: ReactNode;
}) {
  return (
    <div className={styles.sectionHead}>
      <h2 id={id} className={styles.h2}>
        {keepModelNames(title)}
      </h2>
      {aside}
    </div>
  );
}

/** A link from content: same-tab for site pages, new tab for external documents. */
export function ContentLink({
  link,
  className,
  arrow = true,
  newTabLabel,
}: {
  link: LinkModel;
  className?: string;
  arrow?: boolean;
  newTabLabel?: string;
}) {
  return (
    <LabLink
      href={link.href}
      className={[styles.textLink, className].filter(Boolean).join(" ")}
      trailingArrow={arrow}
      {...(link.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
    >
      {link.label}
      {link.external && newTabLabel ? <span className="sr-only"> ({newTabLabel})</span> : null}
    </LabLink>
  );
}
