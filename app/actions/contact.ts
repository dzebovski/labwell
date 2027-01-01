"use server";

// Relative paths with extensions, as in lib/: the test runs this file in plain Node.
import { checkForBot } from "../../lib/bot-check.ts";
import type { ContactFormState } from "../../lib/contact-form-fields.ts";
import { buildEnquiryEmail, parseSubmission, sendEnquiry } from "../../lib/contact-form.ts";
import { SITE_URL } from "../../lib/site-config.ts";

/**
 * Contact form submission, called by the form's script or, without JavaScript, by a plain POST to
 * the page. Public by design (anyone may send an enquiry), so it only checks input and filters spam.
 *
 * "sent" is answered only when Resend took the e-mail, with one exception: a filled honeypot, so
 * that bots learn nothing. Everything that was not delivered leaves one line in the log.
 */
export async function submitContact(_previous: ContactFormState, formData: FormData): Promise<ContactFormState> {
  const parsed = parseSubmission(formData);
  const { page, locale, ...values } = parsed.enquiry;

  if (parsed.kind === "honeypot") {
    logNotDelivered("warn", { reason: "honeypot", page, locale });
    return { status: "sent" };
  }
  if (parsed.kind === "invalid") {
    logNotDelivered("warn", { reason: "invalid", fields: parsed.errors, page, locale });
    return { status: "invalid", errors: parsed.errors, values };
  }
  // A plain POST without JavaScript cannot be checked, so BotID takes it for a bot. Such a visitor, like
  // anyone taken for a bot by mistake, sees "failed" with the advice to call, never a false "sent".
  const verdict = await checkForBot();
  if (verdict === "bot") {
    logNotDelivered("warn", { reason: "bot", page, locale });
    return { status: "failed", values };
  }
  if (verdict === "unknown") console.error(JSON.stringify({ event: "contact_form", outcome: "bot_check_failed", page, locale }));

  if (parsed.kind === "too-fast") {
    logNotDelivered("warn", { reason: "too-fast", page, locale });
    return { status: "failed", values };
  }

  const delivery = await sendEnquiry(buildEnquiryEmail(parsed.enquiry, SITE_URL), {
    RESEND_API_KEY: process.env.RESEND_API_KEY,
    CONTACT_FORM_TO: process.env.CONTACT_FORM_TO,
    CONTACT_FORM_FROM: process.env.CONTACT_FORM_FROM,
  });
  if (delivery.status === "sent") return { status: "sent" };

  const { status, ...details } = delivery;
  logNotDelivered("error", { ...details, page, locale });
  return { status, values };
}

/** One JSON line, searchable in the Vercel logs by "contact_form". Never pass what the visitor typed. */
function logNotDelivered(level: "warn" | "error", details: Record<string, unknown>) {
  console[level](JSON.stringify({ event: "contact_form", outcome: "not_delivered", ...details }));
}
