import { Section, SectionHead } from "@/components/product-page/blocks/shared";
import productStyles from "@/components/product-page/product-page.module.css";
import type { IconName } from "@/lib/site-content/icon-names";
import type { ServicesPageContent } from "@/lib/site-content/schema-static-pages";

import styles from "./static-page.module.css";

/** Icons of the services on the About page; content ids also serve as stable section anchors. */
export const serviceIcons: Record<ServicesPageContent["services"][number]["id"], IconName> = {
  "solution-selection": "message",
  supply: "truck",
  "installation-training": "graduation-cap",
  maintenance: "wrench",
  "application-support": "flask",
};

export function ServiceSections({ items }: { items: ServicesPageContent["services"] }) {
  return items.map((item) => (
    <Section key={item.id} id={item.id} labelledBy={`${item.id}-title`} className={`${productStyles.split} ${styles.service}`}>
      <SectionHead id={`${item.id}-title`} title={item.title} />
      <p className={`${productStyles.contactText} ${styles.serviceText}`}>{item.text}</p>
    </Section>
  ));
}
