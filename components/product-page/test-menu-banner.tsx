import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import { Section, SectionHead } from "@/components/ui/section";
import { TestMenuIcon } from "@/components/ui/test-menu-icon";
import type { ProductPageModel } from "@/lib/site-content/model";

import styles from "./test-menu-banner.module.css";

/** The main figure of the test menu, a few of its categories and a link to the whole menu (mockup V13-X8). */
export function TestMenuBanner({ menu }: { menu: NonNullable<ProductPageModel["testMenu"]> }) {
  return (
    <Section labelledBy="test-menu-title">
      <SectionHead id="test-menu-title" title={menu.h2} />
      <div className={styles.banner}>
        <div className={styles.bannerSummary}>
          {menu.bigNumber ? (
            <p className={styles.bannerNumber}>
              <span className={styles.bannerValue}>{menu.bigNumber.value}</span>{" "}
              <span className={styles.bannerLabel}>{menu.bigNumber.label}</span>
            </p>
          ) : null}
          <p className={styles.bannerText}>{menu.text}</p>
        </div>
        {menu.groups.length ? (
          <div className={styles.testCards}>
            {menu.groups.map((group) => (
              <section key={group.id} className={styles.testCard} aria-labelledby={`tests-${group.id}`}>
                <h3 id={`tests-${group.id}`} className={styles.testCardTitle}>
                  <TestMenuIcon groupId={group.id} size={26} />
                  {group.name}
                </h3>
                <ul className={styles.testCardList}>
                  {group.tests.map((test) => (
                    <li key={test.id}>{test.name}</li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        ) : null}
        {menu.cta ? (
          <Link href={menu.cta.href} className={styles.bannerCta}>
            {menu.cta.label}
            <ArrowUpRight aria-hidden="true" size={17} strokeWidth={1.8} />
          </Link>
        ) : null}
      </div>
    </Section>
  );
}
