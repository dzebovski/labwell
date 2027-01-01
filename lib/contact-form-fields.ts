/**
 * What the browser and the server must agree on about the contact form: field names, limits and
 * the check of one field. No imports: this file is in the browser bundle of every page with the
 * form, and importing it from lib/contact-form.ts instead would bring zod along.
 */

/** Hidden field that bots fill in and people never see. The name means nothing to autofill. */
export const HONEYPOT_FIELD = "lw_ref";
/** Milliseconds the form was open, measured by the browser. Absent when sent without JavaScript. */
export const ELAPSED_FIELD = "elapsed";
/** A faster submission looks like a script; for a quick person (autofill) the form waits it out. */
export const MIN_FILL_MS = 2500;

export const contactFields = ["name", "phone", "email", "message"] as const;
export type ContactField = (typeof contactFields)[number];
export type ContactValues = Record<ContactField, string>;

export const requiredFields: readonly ContactField[] = ["name", "phone"];

/** Longest accepted text, in characters. The phone length is part of its pattern. */
export const MAX_LENGTH = { name: 120, email: 200, message: 4000 } as const;

const phonePattern = /^\+?[\d\s()\-.]{7,20}$/;
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export type FieldProblem = "required" | "format" | "too-long";
export type ContactErrors = Partial<Record<ContactField, FieldProblem>>;

/** What the form shows. `values` lets the page sent back without JavaScript keep the typed text. */
export type ContactFormState = {
  status: "idle" | "sent" | "failed" | "unconfigured" | "invalid";
  errors?: ContactErrors;
  values?: ContactValues;
};

export const initialContactState: ContactFormState = { status: "idle" };

/** Invisible text-direction marks: phone numbers copied from a contacts app often carry them. */
const directionMarks = /[\u061C\u200E\u200F\u202A-\u202E\u2066-\u2069]/g;

/**
 * The value as it is checked and sent. A browser posts line breaks as CRLF, which would count twice;
 * other control characters become spaces, so a name cannot break the e-mail subject.
 */
export function cleanValue(name: ContactField, value: string): string {
  const text = value.replace(/\r\n?/g, "\n").replace(directionMarks, "");
  return text.replace(name === "message" ? /(?![\n\t])\p{Cc}/gu : /[\p{Cc}\u2028\u2029]/gu, " ").trim();
}

/** Checks cleaned values. An empty result means the enquiry can be sent. */
export function checkContactValues(values: ContactValues): ContactErrors {
  const errors: ContactErrors = {};
  for (const name of contactFields) {
    const problem = fieldProblem(name, values[name]);
    if (problem) errors[name] = problem;
  }
  return errors;
}

function fieldProblem(name: ContactField, value: string): FieldProblem | undefined {
  if (!value) return requiredFields.includes(name) ? "required" : undefined;
  if (name === "phone") {
    return phonePattern.test(value) && value.replace(/\D/g, "").length >= 7 ? undefined : "format";
  }
  if (value.length > MAX_LENGTH[name]) return "too-long";
  return name === "email" && !emailPattern.test(value) ? "format" : undefined;
}
