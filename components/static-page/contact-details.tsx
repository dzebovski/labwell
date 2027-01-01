import { Mail, Phone } from "lucide-react";

import { Section, SectionHead } from "@/components/ui/section";
import shared from "@/components/ui/shared.module.css";
import { company } from "@/content/company";
import type { Locale } from "@/i18n/config";
import { telHref } from "@/lib/phone";
import type { ContactsPageContent } from "@/lib/site-content/schema-static-pages";

import styles from "./contact-details.module.css";

type Props = {
  locale: Locale;
  details: ContactsPageContent["details"];
  phone?: string;
  email?: string;
  emailLabel: string;
};

/** Phone, legal name with the address, and e-mail of the company. */
export function ContactDetails({ locale, details, phone, email, emailLabel }: Props) {
  return (
    <Section labelledBy="details-title">
      <SectionHead id="details-title" title={details.title} />
      <dl className={`${shared.card} ${styles.details}`}>
        {phone ? (
          <div>
            <dt>{details.phoneLabel}</dt>
            <dd>
              <a className={shared.contactLink} href={telHref(phone)}>
                <Phone size={18} aria-hidden="true" />{phone}
              </a>
            </dd>
          </div>
        ) : null}
        <div>
          <dt>{details.addressLabel}</dt>
          <dd>
            <strong>{company.legalName[locale]}</strong>
            <address className={styles.address}>{company.address[locale]}</address>
          </dd>
        </div>
        {email ? (
          <div>
            <dt>{emailLabel}</dt>
            <dd>
              <a className={shared.contactLink} href={`mailto:${email}`}>
                <Mail size={18} aria-hidden="true" />{email}
              </a>
            </dd>
          </div>
        ) : null}
      </dl>
    </Section>
  );
}
