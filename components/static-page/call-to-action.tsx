import Link from "next/link";

import { buttonClassName } from "@/components/ui/button";
import { Section } from "@/components/ui/section";
import shared from "@/components/ui/shared.module.css";
import type { Locale } from "@/i18n/config";
import { withLocale } from "@/lib/locale-routing";

import styles from "./call-to-action.module.css";

type Props = {
  contact: { title: string; text: string; link: { label: string; href: string } };
  locale: Locale;
};

/** The dark block that ends a page without the contact form: a text and a button to the contacts. */
export function CallToAction({ contact, locale }: Props) {
  return (
    <Section id="contact" labelledBy="contact-title">
      <div className={`${shared.card} ${styles.callToAction}`}>
        <div className={styles.callToActionCopy}>
          <h2 id="contact-title" className={shared.h2}>{contact.title}</h2>
          <p className={shared.text}>{contact.text}</p>
        </div>
        <Link href={withLocale(locale, contact.link.href)} className={buttonClassName({ size: "lg" })}>
          {contact.link.label}
        </Link>
      </div>
    </Section>
  );
}
