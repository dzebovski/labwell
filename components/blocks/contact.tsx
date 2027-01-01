import { keepModelNames } from "@/components/ui/section";
import shared from "@/components/ui/shared.module.css";
import { telHref } from "@/lib/phone";
import type { ProductPageModel } from "@/lib/site-content/model";

import { ContactForm, type ContactFormMessages } from "./contact-form";
import styles from "./contact.module.css";

/** The last section of a page: a text, the phone and the e-mail beside the contact form. */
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
          <h2 id="contact-title" className={shared.h2}>
            {keepModelNames(contact.h2)}
          </h2>
          <p className={shared.text}>{contact.text}</p>
          {contact.phone || contact.email ? (
            <dl className={styles.contactList}>
              {contact.phone ? (
                <div>
                  <dt>{labels.phone}</dt>
                  <dd>
                    <a className={shared.contactLink} data-kind="phone" href={telHref(contact.phone)}>
                      {contact.phone}
                    </a>
                  </dd>
                </div>
              ) : null}
              {contact.email ? (
                <div>
                  <dt>{labels.email}</dt>
                  <dd>
                    <a className={shared.contactLink} href={`mailto:${contact.email}`}>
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
