import { Section, SectionHead } from "@/components/ui/section";
import shared from "@/components/ui/shared.module.css";
import type { ProductPageModel } from "@/lib/site-content/model";

import styles from "./about.module.css";

export function About({ about }: { about: NonNullable<ProductPageModel["about"]> }) {
  return (
    <Section labelledBy="about-title" className={shared.split}>
      <SectionHead id="about-title" title={about.h2} />
      <p className={styles.aboutText}>{about.text}</p>
    </Section>
  );
}
