import { Section, SectionHead } from "@/components/ui/section";
import shared from "@/components/ui/shared.module.css";
import type { ServicesPageContent } from "@/lib/site-content/schema-static-pages";

import styles from "./service-sections.module.css";

/** The services one after another; their ids are the anchors that other pages link to. */
export function ServiceSections({ items }: { items: ServicesPageContent["services"] }) {
  return items.map((item) => (
    <Section key={item.id} id={item.id} labelledBy={`${item.id}-title`} className={`${shared.split} ${styles.service}`}>
      <SectionHead id={`${item.id}-title`} title={item.title} />
      <p className={`${shared.text} ${styles.serviceText}`}>{item.text}</p>
    </Section>
  ));
}
