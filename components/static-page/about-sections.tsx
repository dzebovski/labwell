import type { CSSProperties } from "react";

import Link from "next/link";
import { ArrowRight, Building2 } from "lucide-react";

import { Section, SectionHead } from "@/components/ui/section";
import shared from "@/components/ui/shared.module.css";
import type { IconName } from "@/lib/site-content/icon-names";
import type { AboutPageContent, ServicePageId } from "@/lib/site-content/schema-static-pages";

import styles from "./about-sections.module.css";
import { ContentIcon } from "./content-icon";

/** Icons of the steps in "our approach", by the id of the service. */
const approachIcons: Record<ServicePageId, IconName> = {
  "solution-selection": "message",
  supply: "truck",
  "installation-training": "graduation-cap",
  maintenance: "wrench",
  "application-support": "flask",
};

type Area = AboutPageContent["areas"]["items"][number] & { href?: string };

/** Key figures right under the page heading: a strip split by lines, for any number of figures. */
export function AboutFacts({ items }: { items: AboutPageContent["facts"]["items"] }) {
  return (
    <dl className={styles.aboutFacts} style={{ "--count": items.length } as CSSProperties}>
      {items.map((item) => (
        <div key={`${item.value}-${item.label}`} className={styles.aboutFact}>
          <dt className={styles.aboutFactLabel}>{item.label}</dt>
          <dd className={styles.aboutFactValue}>{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function AboutIntro({ intro, audience }: Pick<AboutPageContent, "intro" | "audience">) {
  return (
    <Section labelledBy="intro-title">
      <div className={styles.aboutSplit}>
        <div className={styles.aboutProse}>
          <SectionHead id="intro-title" title={intro.title} />
          {intro.paragraphs.map((paragraph) => (
            <p key={paragraph} className={shared.text}>{paragraph}</p>
          ))}
        </div>
        <aside className={`${shared.card} ${styles.aboutAside}`} aria-labelledby="audience-title">
          <h3 id="audience-title" className={shared.h3}>{audience.title}</h3>
          <p className={shared.text}>{audience.text}</p>
        </aside>
      </div>
    </Section>
  );
}

export function AboutAreas({ areas, items }: { areas: AboutPageContent["areas"]; items: Area[] }) {
  return (
    <Section labelledBy="areas-title">
      <SectionHead id="areas-title" title={areas.title} />
      <p className={`${shared.text} ${styles.aboutIntroText}`}>{areas.text}</p>
      <ul className={styles.aboutAreas}>
        {items.map((item) => (
          <li key={item.id}>
            {item.href ? (
              <Link href={item.href} className={styles.aboutArea}>
                <span>{item.title}</span>
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            ) : (
              <span className={styles.aboutArea}>{item.title}</span>
            )}
          </li>
        ))}
      </ul>
    </Section>
  );
}

export function AboutApproach({ approach, href }: { approach: AboutPageContent["approach"]; href: string }) {
  return (
    <Section labelledBy="approach-title">
      <SectionHead
        id="approach-title"
        title={approach.title}
        aside={
          <Link href={href} className={styles.aboutMore}>
            {approach.link.label}
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        }
      />
      <ol className={shared.benefitGrid} style={{ "--cols": 3 } as CSSProperties}>
        {approach.items.map((item) => (
          <li key={item.id} className={shared.benefit}>
            <span className={styles.approachIcon}><ContentIcon name={approachIcons[item.id]} size={28} /></span>
            <h3 className={shared.h3}>{item.title}</h3>
            <p className={shared.text}>{item.text}</p>
          </li>
        ))}
      </ol>
    </Section>
  );
}

/** Team and quality side by side: two short confirmed facts about the company. */
export function AboutTeamQuality({ team, quality }: Pick<AboutPageContent, "team" | "quality">) {
  return (
    <Section labelledBy="team-title">
      <div className={styles.aboutPair}>
        {[
          { id: "team-title", ...team },
          { id: "quality-title", ...quality },
        ].map((block) => (
          <div key={block.id} className={`${shared.card} ${styles.aboutPanel}`}>
            <h2 id={block.id} className={shared.h2}>{block.title}</h2>
            <p className={shared.text}>{block.text}</p>
          </div>
        ))}
      </div>
    </Section>
  );
}

export function AboutWhy({ why }: { why: AboutPageContent["why"] }) {
  return (
    <Section labelledBy="why-title">
      <SectionHead id="why-title" title={why.title} />
      <ul className={shared.benefitGrid} style={{ "--cols": 3 } as CSSProperties}>
        {why.items.map((item) => (
          <li key={item.title} className={shared.benefit}>
            <h3 className={shared.h3}>{item.title}</h3>
            <p className={shared.text}>{item.text}</p>
          </li>
        ))}
      </ul>
    </Section>
  );
}

/**
 * Client logos. LabWell has not sent logos yet, so neutral placeholder tiles stand in
 * for them (decision of 2026-10-15). TODO(about-clients): replace with real logos.
 */
export function AboutClients({ clients, placeholders = 6 }: { clients: AboutPageContent["clients"]; placeholders?: number }) {
  return (
    <Section labelledBy="clients-title">
      <SectionHead id="clients-title" title={clients.title} />
      <p className={`${shared.text} ${styles.aboutIntroText}`}>{clients.text}</p>
      <ul className={styles.aboutLogos} aria-hidden="true">
        {Array.from({ length: placeholders }, (_, index) => (
          <li key={index} className={styles.aboutLogo}>
            <Building2 size={22} />
            <span className={styles.aboutLogoBar} />
          </li>
        ))}
      </ul>
    </Section>
  );
}
