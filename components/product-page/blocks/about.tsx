import type { ProductPageModel } from "@/lib/site-content/model";

import styles from "../product-page.module.css";
import { Section, SectionHead } from "./shared";

export function About({ about }: { about: NonNullable<ProductPageModel["about"]> }) {
  return (
    <Section labelledBy="about-title" className={styles.split}>
      <SectionHead id="about-title" title={about.h2} />
      <p className={styles.aboutText}>{about.text}</p>
    </Section>
  );
}
