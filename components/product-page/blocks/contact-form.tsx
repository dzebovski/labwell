"use client";

import Link from "next/link";
import { useParams, usePathname } from "next/navigation";
import { useActionState, useEffect, useRef, useState, useTransition, type FormEvent } from "react";
import { flushSync } from "react-dom";

import { submitContact } from "@/app/actions/contact";
import globalStyles from "@/components/labwell-ui.module.css";
import { Button, TextField } from "@/components/ui/primitives";
import { isLocale } from "@/i18n/config";
import {
  checkContactValues,
  cleanValue,
  contactFields,
  ELAPSED_FIELD,
  HONEYPOT_FIELD,
  initialContactState,
  MAX_LENGTH,
  MIN_FILL_MS,
  type ContactField,
  type ContactFormState,
  type ContactValues,
} from "@/lib/contact-form-fields";
import { withLocale } from "@/lib/locale-routing";
import type { ContactModel } from "@/lib/site-content/model";

import styles from "../product-page.module.css";

type Field = ContactModel["fields"][number];

export type ContactFormMessages = {
  required: string;
  phone: string;
  email: string;
  /** With `{max}` for the limit. */
  tooLong: string;
  sending: string;
  sent: string;
  failed: string;
  testMode: string;
};

/** Where the browser lands after a submission without JavaScript. */
const RESULT_ID = "contact-result";

/** Longer than the server needs at worst: the bot check and two attempts to send the e-mail. */
const SEND_LIMIT_MS = 25_000;

function rejectAfter(ms: number): Promise<never> {
  return new Promise((_, reject) => setTimeout(() => reject(new Error("No answer")), ms));
}

function readValues(data: FormData): ContactValues {
  const value = (name: ContactField) => cleanValue(name, String(data.get(name) ?? ""));
  return { name: value("name"), phone: value("phone"), email: value("email"), message: value("message") };
}

/**
 * Contact form. With JavaScript it checks the fields and calls the `submitContact` Server Action
 * in place. Before the scripts are ready, or without them, the browser POSTs the form to the same
 * action and the server sends the page back with the result (`useActionState`), so what was typed
 * never gets into the address. Spam checks and the e-mail are on the server, see lib/contact-form.ts.
 */
export function ContactForm({
  fields,
  submitLabel,
  consent,
  messagePrefill,
  messages,
}: {
  fields: Field[];
  submitLabel: string;
  consent?: ContactModel["consent"];
  messagePrefill?: string;
  messages: ContactFormMessages;
}) {
  const page = usePathname();
  const params = useParams<{ locale?: string }>();
  const locale = params.locale && isLocale(params.locale) ? params.locale : "uk";
  const consentHref = consent?.link
    ? params.locale && isLocale(params.locale) && consent.link.href.startsWith("/")
      ? withLocale(params.locale, consent.link.href)
      : consent.link.href
    : undefined;

  // `posted` is the answer to a POST without JavaScript; with JavaScript `onSubmit` takes over.
  const [posted, postAction] = useActionState(submitContact, initialContactState, `${page}#${RESULT_ID}`);
  const [result, setResult] = useState<ContactFormState>(posted);
  const [pending, startTransition] = useTransition();
  // `pending` changes only with the next render; a second click may come before it.
  const sending = useRef(false);
  // Set after hydration, on the same monotonic clock that `onSubmit` reads.
  const openedAt = useRef<number>(undefined);
  useEffect(() => {
    openedAt.current = performance.now();
  }, []);

  function errorText(name: ContactField): string | undefined {
    switch (result.errors?.[name]) {
      case "required":
        return messages.required;
      case "too-long":
        return name === "phone" ? messages.phone : messages.tooLong.replace("{max}", String(MAX_LENGTH[name]));
      case "format":
        return name === "phone" ? messages.phone : messages.email;
      default:
        return undefined;
    }
  }

  /** Shows the errors and moves focus to the first one, after its text is in place to be read out. */
  function showErrors(form: HTMLFormElement, state: ContactFormState) {
    flushSync(() => setResult(state));
    const firstInvalid = contactFields.find((name) => state.errors?.[name]);
    if (firstInvalid) form.querySelector<HTMLElement>(`[name="${firstInvalid}"]`)?.focus();
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending.current) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const errors = checkContactValues(readValues(data));
    if (Object.keys(errors).length > 0) {
      showErrors(form, { status: "invalid", errors });
      return;
    }

    sending.current = true;
    startTransition(async () => {
      try {
        if (openedAt.current !== undefined) {
          // The server refuses a submission this fast. A person can be that quick with autofill: wait.
          const missing = MIN_FILL_MS - (performance.now() - openedAt.current);
          if (missing > 0) await new Promise((resolve) => setTimeout(resolve, missing + 50));
          data.set(ELAPSED_FIELD, String(Math.round(performance.now() - openedAt.current)));
        }
        // BotID adds its check to this request. If a browser extension stops the check, it may never answer.
        const state = await Promise.race([submitContact(initialContactState, data), rejectAfter(SEND_LIMIT_MS)]);
        if (state.status === "invalid") {
          showErrors(form, state);
          return;
        }
        flushSync(() => setResult(state));
        if (state.status === "sent") form.reset();
      } catch {
        setResult({ status: "failed" });
      } finally {
        sending.current = false;
      }
    });
  }

  function clearError(name: ContactField) {
    if (result.errors?.[name]) setResult((current) => ({ ...current, errors: { ...current.errors, [name]: undefined } }));
  }

  const resultText =
    result.status === "sent"
      ? messages.sent
      : result.status === "failed"
        ? messages.failed
        : result.status === "unconfigured"
          ? messages.testMode
          : "";
  const showResult = !pending && resultText !== "";

  return (
    <form className={styles.form} action={postAction} onSubmit={onSubmit} noValidate>
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="page" value={page} />
      <div className={styles.honeypot} aria-hidden="true">
        <label>
          Leave this empty
          <input
            type="text"
            name={HONEYPOT_FIELD}
            tabIndex={-1}
            autoComplete="off"
            defaultValue=""
            // Password managers: 1Password, LastPass, Bitwarden, Dashlane.
            data-1p-ignore
            data-lpignore="true"
            data-bwignore
            data-form-type="other"
          />
        </label>
      </div>
      {fields.map((field) => {
        const id = `contact-${field.name}`;
        const label = field.required ? `${field.label} *` : field.label;
        const wide = field.name === "email" || field.name === "message";
        const className = wide ? styles.formWide : undefined;
        const error = errorText(field.name);
        const typed = result.status === "sent" ? undefined : posted.values?.[field.name];

        if (field.type === "textarea") {
          const messageId = `${id}-error`;
          return (
            <div key={field.name} className={`${globalStyles.fieldGroup} ${className ?? ""}`}>
              <label htmlFor={id} className={globalStyles.fieldLabel}>
                {label}
              </label>
              <div className={`${globalStyles.inputShell} ${error ? globalStyles.inputShellError : ""}`}>
                <textarea
                  id={id}
                  name={field.name}
                  rows={4}
                  defaultValue={typed ?? (field.name === "message" ? messagePrefill : undefined)}
                  data-typed={typed ? "" : undefined}
                  className={styles.textarea}
                  aria-invalid={Boolean(error)}
                  aria-describedby={error ? messageId : undefined}
                  onChange={() => clearError(field.name)}
                />
              </div>
              {error ? (
                <p id={messageId} className={globalStyles.fieldError}>
                  {error}
                </p>
              ) : null}
            </div>
          );
        }

        return (
          <TextField
            key={field.name}
            id={id}
            name={field.name}
            type={field.type}
            label={label}
            required={field.required}
            autoComplete={field.name === "name" ? "name" : field.name === "phone" ? "tel" : field.name === "email" ? "email" : undefined}
            inputMode={field.type === "tel" ? "tel" : undefined}
            defaultValue={typed}
            error={error}
            containerClassName={className}
            onChange={() => clearError(field.name)}
          />
        );
      })}

      <div className={`${styles.formWide} ${styles.formFoot}`}>
        <Button
          type="submit"
          size="lg"
          className={styles.submit}
          // Not `disabled`: that would drop the keyboard focus. Looks the same.
          aria-disabled={pending}
          style={pending ? { opacity: 0.42, cursor: "not-allowed" } : undefined}
        >
          {pending ? messages.sending : submitLabel}
        </Button>
        {consent ? (
          <p className={styles.consent}>
            {consent.before}
            {consent.link && consentHref ? <Link href={consentHref}>{consent.link.label}</Link> : null}
            {consent.after}
          </p>
        ) : null}
        {/* Always in the page: screen readers announce changes in it, not its arrival. While empty it takes no space. */}
        <p
          id={RESULT_ID}
          role="status"
          tabIndex={-1}
          className={showResult ? styles.formStatus : globalStyles.visuallyHidden}
          data-tone={showResult && result.status === "failed" ? "error" : undefined}
          // After a POST without JavaScript: leaves the fields above the result on screen.
          style={{ scrollMarginTop: "60vh" }}
        >
          {pending ? messages.sending : resultText}
        </p>
      </div>
    </form>
  );
}
