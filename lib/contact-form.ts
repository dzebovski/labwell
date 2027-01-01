/**
 * Contact form on the server: reading the submission, spam checks, the e-mail text and delivery
 * through Resend's HTTP API. Pure apart from `sendEnquiry`, which takes `fetch` and the environment
 * as arguments so tests never reach the network.
 *
 * Environment (Vercel → Settings → Environment Variables):
 *   RESEND_API_KEY     — set by the Resend integration from the Vercel Marketplace;
 *   CONTACT_FORM_TO    — where enquiries go (comma-separated for several addresses);
 *   CONTACT_FORM_FROM  — sender; until LabWell's domain is verified in Resend it stays
 *                        "LabWell <onboarding@resend.dev>", which only delivers to the Resend
 *                        account owner's address.
 */
import { createHash } from "node:crypto";

import { z } from "zod";

import {
  checkContactValues,
  cleanValue,
  ELAPSED_FIELD,
  HONEYPOT_FIELD,
  MIN_FILL_MS,
  type ContactErrors,
  type ContactField,
  type ContactValues,
} from "./contact-form-fields.ts";

/** Resend refuses the whole e-mail over a bad Reply-To, so only an address this strict goes there. */
const replyToSchema = z.email();
const pageSchema = z.string().max(300).regex(/^\/(uk|en)(\/[a-z0-9-]+)*$/).catch("/");
const localeSchema = z.enum(["uk", "en"]).catch("uk");

export type Enquiry = ContactValues & { page: string; locale: "uk" | "en" };

export type ParsedSubmission =
  | { kind: "valid"; enquiry: Enquiry }
  | { kind: "invalid"; enquiry: Enquiry; errors: ContactErrors }
  | { kind: "honeypot"; enquiry: Enquiry }
  | { kind: "too-fast"; enquiry: Enquiry };

function field(data: FormData, name: string): string {
  const value = data.get(name);
  return typeof value === "string" ? value : "";
}

/**
 * Reads the submitted form. The page and the language are filled in by the form itself, so a wrong
 * value falls back to a default instead of costing LabWell the enquiry.
 *
 * Time check: the browser measures how long the form was open with its own clock. Without the field
 * the form was sent before its scripts loaded or with JavaScript off: that is a real way to send it,
 * so such an enquiry is accepted here (the bot check has its own opinion, see the action). Only a stated time that is too short or is not a number fails.
 */
export function parseSubmission(data: FormData): ParsedSubmission {
  const text = (name: ContactField) => cleanValue(name, field(data, name));
  const enquiry: Enquiry = {
    name: text("name"),
    phone: text("phone"),
    email: text("email"),
    message: text("message"),
    page: pageSchema.parse(field(data, "page")),
    locale: localeSchema.parse(field(data, "locale")),
  };

  if (field(data, HONEYPOT_FIELD).trim()) return { kind: "honeypot", enquiry };

  const errors = checkContactValues(enquiry);
  if (Object.keys(errors).length > 0) return { kind: "invalid", enquiry, errors };

  const elapsed = field(data, ELAPSED_FIELD);
  if (elapsed && !(Number(elapsed) >= MIN_FILL_MS)) return { kind: "too-fast", enquiry };

  return { kind: "valid", enquiry };
}

const escapeHtml = (value: string) =>
  value.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]!);

/**
 * The e-mail LabWell receives. Always in Ukrainian: it is read by the team, not the visitor.
 * The message goes last, so its text cannot pass for one of the rows above it.
 */
export function buildEnquiryEmail(enquiry: Enquiry, siteUrl: string) {
  const pageUrl = `${siteUrl.replace(/\/$/, "")}${enquiry.page}`;
  const rows: Array<[string, string]> = [
    ["Ім’я", enquiry.name],
    ["Телефон", enquiry.phone],
    ["Email", enquiry.email || "—"],
    ["Сторінка", pageUrl],
    ["Мова сайту", enquiry.locale],
    ["Повідомлення", enquiry.message || "—"],
  ];

  return {
    subject: `Заявка з сайту LabWell — ${[...enquiry.name].slice(0, 60).join("")}`,
    text: rows.map(([label, value]) => `${label}: ${value}`).join("\n"),
    html: [
      `<h2 style="font-family:sans-serif">Заявка з сайту LabWell</h2>`,
      `<table style="font-family:sans-serif;border-collapse:collapse">`,
      ...rows.map(
        ([label, value]) =>
          `<tr><td style="padding:4px 12px 4px 0;color:#41576b;vertical-align:top">${label}</td>` +
          `<td style="padding:4px 0;white-space:pre-wrap">${escapeHtml(value)}</td></tr>`,
      ),
      `</table>`,
    ].join(""),
    replyTo: replyToSchema.safeParse(enquiry.email).success ? enquiry.email : undefined,
  };
}

/** `reason` is a code for the log, never text from the visitor or from Resend's message. */
export type Delivery =
  | { status: "sent"; attempts: number }
  | { status: "unconfigured"; reason: string }
  | { status: "failed"; reason: string; httpStatus?: number; attempts: number };

type Env = Partial<Record<"RESEND_API_KEY" | "CONTACT_FORM_TO" | "CONTACT_FORM_FROM", string>>;

const ATTEMPT_TIMEOUT_MS = 5_000;
const RETRY_DELAY_MS = 1_000;

/**
 * Sends the enquiry through Resend, with one retry after a network error, a timeout, a 5xx or the
 * per-second limit. The Idempotency-Key is a hash of the whole request: for 24 hours Resend answers
 * the same request with the e-mail already sent, so neither our retry nor a visitor who presses the
 * button again or reloads the page makes a second e-mail.
 */
export async function sendEnquiry(
  email: ReturnType<typeof buildEnquiryEmail>,
  env: Env,
  { fetchImpl = fetch, retryDelayMs = RETRY_DELAY_MS }: { fetchImpl?: typeof fetch; retryDelayMs?: number } = {},
): Promise<Delivery> {
  const apiKey = env.RESEND_API_KEY?.trim();
  const to = env.CONTACT_FORM_TO?.split(",").map((address) => address.trim()).filter(Boolean) ?? [];
  if (!apiKey) return { status: "unconfigured", reason: "no_RESEND_API_KEY" };
  if (to.length === 0) return { status: "unconfigured", reason: "no_CONTACT_FORM_TO" };

  const body = JSON.stringify({
    from: env.CONTACT_FORM_FROM?.trim() || "LabWell <onboarding@resend.dev>",
    to,
    subject: email.subject,
    text: email.text,
    html: email.html,
    ...(email.replyTo ? { reply_to: email.replyTo } : {}),
  });
  const headers = {
    Authorization: `Bearer ${apiKey}`,
    "Content-Type": "application/json",
    "Idempotency-Key": createHash("sha256").update(body).digest("hex"),
  };

  for (let attempts = 1; ; attempts += 1) {
    const failure = await attemptDelivery(fetchImpl, { method: "POST", headers, body });
    if (!failure) return { status: "sent", attempts };
    const { retryable, ...rest } = failure;
    if (!retryable || attempts === 2) return { status: "failed", ...rest, attempts };
    await new Promise((resolve) => setTimeout(resolve, retryDelayMs));
  }
}

type Failure = { reason: string; httpStatus?: number; retryable: boolean };

/** One request to Resend; undefined when it accepted the e-mail. */
async function attemptDelivery(fetchImpl: typeof fetch, init: RequestInit): Promise<Failure | undefined> {
  let response: Response;
  try {
    response = await fetchImpl("https://api.resend.com/emails", {
      ...init,
      signal: AbortSignal.timeout(ATTEMPT_TIMEOUT_MS),
    });
  } catch (error) {
    const timedOut = error instanceof Error && error.name === "TimeoutError";
    return { reason: timedOut ? "timeout" : "network", retryable: true };
  }
  if (response.ok) return undefined;

  const reason = await errorName(response);
  // A used-up daily or monthly quota is also a 429, but a second request cannot help there.
  const retryable = response.status >= 500 || reason === "rate_limit_exceeded";
  return { reason, httpStatus: response.status, retryable };
}

/** Resend's error code, e.g. "daily_quota_exceeded". Its message is left out: it may quote an address. */
async function errorName(response: Response): Promise<string> {
  try {
    const { name } = (await response.json()) as { name?: unknown };
    if (typeof name === "string" && /^[a-z_]{1,60}$/.test(name)) return name;
  } catch {
    // Not JSON: the HTTP status in the log has to do.
  }
  return "unknown";
}
