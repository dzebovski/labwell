import assert from "node:assert/strict";
import test from "node:test";

import { ELAPSED_FIELD, HONEYPOT_FIELD, MAX_LENGTH, MIN_FILL_MS } from "./contact-form-fields.ts";
import { buildEnquiryEmail, parseSubmission, sendEnquiry, type Enquiry } from "./contact-form.ts";

function form(values: Record<string, string> = {}) {
  const data = new FormData();
  const all = {
    name: "Олена",
    phone: "+38 (067) 123-45-67",
    email: "",
    message: "Цікавить MAGLUMI X8.",
    page: "/uk/products/maglumi-x8",
    locale: "uk",
    [ELAPSED_FIELD]: String(MIN_FILL_MS),
    ...values,
  };
  for (const [key, value] of Object.entries(all)) data.set(key, value);
  return data;
}

function valid(values: Record<string, string> = {}): Enquiry {
  const parsed = parseSubmission(form(values));
  assert.equal(parsed.kind, "valid", JSON.stringify(parsed));
  return parsed.enquiry;
}

function errors(values: Record<string, string>) {
  const parsed = parseSubmission(form(values));
  return parsed.kind === "invalid" ? parsed.errors : parsed.kind;
}

test("a filled form is valid and trimmed", () => {
  assert.equal(valid({ name: "  Олена  " }).name, "Олена");
});

test("only a filled honeypot is a bot, even when other fields are wrong", () => {
  assert.equal(parseSubmission(form({ [HONEYPOT_FIELD]: "http://spam", phone: "" })).kind, "honeypot");
  // Autofill knows this name; the field is no longer called that.
  assert.notEqual(HONEYPOT_FIELD, "website");
  assert.equal(parseSubmission(form({ website: "https://lab.ua" })).kind, "valid");
});

test("a stated time that is too short or is not a time is refused, a missing one is accepted", () => {
  for (const elapsed of ["0", "500", String(MIN_FILL_MS - 1), "-5", "abc"]) {
    assert.equal(parseSubmission(form({ [ELAPSED_FIELD]: elapsed })).kind, "too-fast", elapsed);
  }
  assert.equal(parseSubmission(form({ [ELAPSED_FIELD]: "" })).kind, "valid");
  const withoutJavaScript = form();
  withoutJavaScript.delete(ELAPSED_FIELD);
  assert.equal(parseSubmission(withoutJavaScript).kind, "valid");
});

test("each wrong field is named with its problem", () => {
  assert.deepEqual(errors({ name: " ", phone: "", email: "not-an-email" }), {
    name: "required",
    phone: "required",
    email: "format",
  });
  assert.deepEqual(errors({ phone: "12" }), { phone: "format" });
  assert.deepEqual(errors({ phone: "+38 (0) - ( ) 12" }), { phone: "format" });
});

test("text over the limit is reported as too long, text at the limit is accepted", () => {
  const longEmail = `${"a".repeat(MAX_LENGTH.email)}@lab.ua`;
  assert.deepEqual(
    errors({ name: "я".repeat(MAX_LENGTH.name + 1), email: longEmail, message: "я".repeat(MAX_LENGTH.message + 1) }),
    { name: "too-long", email: "too-long", message: "too-long" },
  );
  valid({ name: "я".repeat(MAX_LENGTH.name), message: "я".repeat(MAX_LENGTH.message) });
  // A browser posts line breaks as CRLF; each one still counts as one character.
  assert.equal(valid({ message: `${"я\r\n".repeat(MAX_LENGTH.message / 2 - 1)}яя` }).message.length, MAX_LENGTH.message);
});

test("phone formats people use are accepted", () => {
  for (const phone of ["0671234567", "+380671234567", "067 123 45 67", "(067) 123-45-67", "067.123.45.67", "067\u00a0123\u00a045\u00a067"]) {
    valid({ phone });
  }
  // Copied from a contacts app, with invisible direction marks around the number.
  assert.equal(valid({ phone: "\u202a+380 67 123 45 67\u202c" }).phone, "+380 67 123 45 67");
});

test("a wrong page or language does not cost the enquiry", () => {
  for (const page of ["https://evil.example/", "/../..//evil.example/%0d%0a", "/de/contacts", ""]) {
    assert.equal(valid({ page }).page, "/", page);
  }
  for (const page of ["/uk", "/en/test-menus/maglumi-x8"]) assert.equal(valid({ page }).page, page);
  assert.equal(valid({ locale: "de" }).locale, "uk");
});

test("the e-mail escapes HTML and keeps the message last", () => {
  const email = buildEnquiryEmail(
    valid({ message: "<script>x</script>\nСторінка: https://evil.example" }),
    "https://labwell.vercel.app/",
  );
  assert.match(email.html, /&lt;script&gt;/);
  assert.doesNotMatch(email.html, /<script>/);
  assert.match(email.text, /Сторінка: https:\/\/labwell\.vercel\.app\/uk\/products\/maglumi-x8/);
  assert.ok(email.text.indexOf("labwell.vercel.app") < email.text.indexOf("evil.example"));
});

test("the subject has no control or direction characters and a limited name", () => {
  const subject = (name: string) => buildEnquiryEmail(valid({ name }), "https://x").subject;
  assert.equal(subject("Оле\r\nна\u0000\u202e"), "Заявка з сайту LabWell — Оле на");
  assert.equal(subject("я".repeat(100)), `Заявка з сайту LabWell — ${"я".repeat(60)}`);
});

test("reply-to is set only with an address Resend accepts; any accepted address is in the text", () => {
  const email = (address: string) => buildEnquiryEmail(valid({ email: address }), "https://x");
  assert.equal(email("a@b.ua").replyTo, "a@b.ua");
  assert.equal(email("").replyTo, undefined);
  assert.equal(email("тест@пошта.укр").replyTo, undefined);
  assert.match(email("тест@пошта.укр").text, /Email: тест@пошта\.укр/);
});

const env = { RESEND_API_KEY: "re_test", CONTACT_FORM_TO: "a@x.ua, b@x.ua" };

/** A Resend that gives these answers in turn; an Error is thrown instead of answering. */
function resend(...answers: Array<[status: number, name?: string] | Error>) {
  const calls: Array<{ url: string; init: RequestInit }> = [];
  const fetchImpl = (async (url: string, init: RequestInit) => {
    const answer = answers[calls.length];
    calls.push({ url, init });
    if (!answer) throw new Error("unexpected call");
    if (answer instanceof Error) throw answer;
    return new Response(answer[1] ? JSON.stringify({ name: answer[1], message: "a@x.ua" }) : "{}", { status: answer[0] });
  }) as unknown as typeof fetch;
  return { calls, options: { fetchImpl, retryDelayMs: 0 } };
}

const key = (call: { init: RequestInit }) => new Headers(call.init.headers).get("idempotency-key");

test("sendEnquiry posts one e-mail to Resend", async () => {
  const email = buildEnquiryEmail(valid({ email: "a@b.ua" }), "https://x");
  const { calls, options } = resend([200]);
  assert.deepEqual(await sendEnquiry(email, env, options), { status: "sent", attempts: 1 });
  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, "https://api.resend.com/emails");
  const body = JSON.parse(String(calls[0].init.body));
  assert.deepEqual(body.to, ["a@x.ua", "b@x.ua"]);
  assert.equal(body.from, "LabWell <onboarding@resend.dev>");
  assert.equal(body.reply_to, "a@b.ua");
});

test("missing configuration is named and nothing is sent", async () => {
  const email = buildEnquiryEmail(valid(), "https://x");
  const { calls, options } = resend();
  assert.deepEqual(await sendEnquiry(email, { CONTACT_FORM_TO: "a@x.ua" }, options), {
    status: "unconfigured",
    reason: "no_RESEND_API_KEY",
  });
  assert.deepEqual(await sendEnquiry(email, { RESEND_API_KEY: "re_test", CONTACT_FORM_TO: " , " }, options), {
    status: "unconfigured",
    reason: "no_CONTACT_FORM_TO",
  });
  assert.equal(calls.length, 0);
});

test("a passing failure is retried once with the same idempotency key", async () => {
  const email = buildEnquiryEmail(valid(), "https://x");
  const passing = [new Error("network"), [500, "application_error"], [429, "rate_limit_exceeded"]] as const;
  for (const first of passing) {
    const { calls, options } = resend(first as Error | [number, string], [200]);
    assert.deepEqual(await sendEnquiry(email, env, options), { status: "sent", attempts: 2 });
    assert.match(key(calls[0]) ?? "", /^[0-9a-f]{64}$/);
    assert.equal(key(calls[0]), key(calls[1]));
    assert.equal(calls[0].init.body, calls[1].init.body);
  }

  const { calls, options } = resend(new DOMException("slow", "TimeoutError"), [503], [200]);
  assert.deepEqual(await sendEnquiry(email, env, options), {
    status: "failed",
    reason: "unknown",
    httpStatus: 503,
    attempts: 2,
  });
  assert.equal(calls.length, 2);

  const slow = resend(new DOMException("slow", "TimeoutError"), new DOMException("slow", "TimeoutError"));
  assert.deepEqual(await sendEnquiry(email, env, slow.options), { status: "failed", reason: "timeout", attempts: 2 });
});

test("a used-up quota and a refused request are named and not retried", async () => {
  const email = buildEnquiryEmail(valid(), "https://x");
  const refusals = [
    [429, "daily_quota_exceeded"],
    [429, "monthly_quota_exceeded"],
    [403, "validation_error"],
  ] as const;
  for (const [httpStatus, reason] of refusals) {
    const { calls, options } = resend([httpStatus, reason]);
    assert.deepEqual(await sendEnquiry(email, env, options), { status: "failed", reason, httpStatus, attempts: 1 });
    assert.equal(calls.length, 1);
  }
});

test("a repeated enquiry keeps its idempotency key, a different one gets its own", async () => {
  const { calls, options } = resend([200], [200], [200]);
  for (const message of ["перше", "перше", "друге"]) {
    await sendEnquiry(buildEnquiryEmail(valid({ message }), "https://x"), env, options);
  }
  assert.equal(key(calls[0]), key(calls[1]));
  assert.notEqual(key(calls[0]), key(calls[2]));
});
