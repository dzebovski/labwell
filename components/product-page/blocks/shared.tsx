import type { ReactNode } from "react";

import { LabLink } from "@/components/ui/primitives";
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
 * nor does the hyphen of "Bio-Rad", "D-10" or "IH-500" (word joiners around it).
 */
export function keepModelNames(title: string) {
  return title
    .replace(/ (?=[A-Z]*\d)/g, "\u00a0")
    .replace(/\b(Bio|[A-Z]{1,3})-(?=Rad\b|\d)/g, "$1\u2060-\u2060");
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
