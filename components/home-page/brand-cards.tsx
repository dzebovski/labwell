import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { BrandLogo } from "@/components/direction-page/cards";
import type { HomeBrandCard } from "@/lib/site-content/home-model";

import styles from "./home-page.module.css";

/** The two brand cards of the home page and of /brands; `heading` is their level under the page's headings. */
export function BrandCards({ cards, heading: Heading = "h3" }: { cards: HomeBrandCard[]; heading?: "h2" | "h3" }) {
  return (
    <ul className={styles.brands}>
      {cards.map((card) => (
        <li key={card.id}>
          <article className={styles.brandCard}>
            <span className={styles.brandLogoBox}>
              <BrandLogo brand={card.brand} />
            </span>
            <div className={styles.brandBody}>
              <Heading className={styles.brandName}>{card.brand.name}</Heading>
              <p className={styles.brandText}>{card.description}</p>
              <Link href={card.href} className={styles.brandLink}>
                {card.linkLabel}
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>
          </article>
        </li>
      ))}
    </ul>
  );
}
