import type { ProductPageModel } from "@/lib/site-content/model";

import styles from "../product-page.module.css";
import { keepModelNames } from "./shared";
import { ContactForm, type ContactFormMessages } from "./contact-form";

export function Contact({
  contact,
  labels,
}: {
  contact: NonNullable<ProductPageModel["contact"]>;
  labels: { phone: string; email: string; form: ContactFormMessages };
}) {
  return (
    <section id="contact" aria-labelledby="contact-title" className={styles.contactSection}>
      <div className={styles.contact}>
        <div className={styles.contactCopy}>
          <h2 id="contact-title" className={styles.h2}>
            {keepModelNames(contact.h2)}
          </h2>
          <p className={styles.contactText}>{contact.text}</p>
          {contact.phone || contact.email ? (
            <dl className={styles.contactList}>
              {contact.phone ? (
                <div>
                  <dt>{labels.phone}</dt>
                  <dd>
                    <a className={styles.contactLink} data-kind="phone" href={`tel:${contact.phone.replace(/[^\d+]/g, "")}`}>
                      {contact.phone}
                    </a>
                  </dd>
                </div>
              ) : null}
              {contact.email ? (
                <div>
                  <dt>{labels.email}</dt>
                  <dd>
                    <a className={styles.contactLink} href={`mailto:${contact.email}`}>
                      {contact.email}
                    </a>
                  </dd>
                </div>
              ) : null}
            </dl>
          ) : null}
        </div>
        <ContactForm
          fields={contact.fields}
          submitLabel={contact.submit}
          consent={contact.consent}
          messagePrefill={contact.messagePrefill}
          messages={labels.form}
        />
      </div>
    </section>
  );
}
