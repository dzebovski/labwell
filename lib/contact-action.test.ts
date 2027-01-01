import assert from "node:assert/strict";
import test, { beforeEach, mock } from "node:test";

import { submitContact } from "../app/actions/contact.ts";
import { ELAPSED_FIELD, HONEYPOT_FIELD, initialContactState } from "./contact-form-fields.ts";

const person = { name: "Олена Тестова", phone: "+380671234567", email: "olena@lab.example", message: "Цікавить X8" };

let resendAnswer: () => Response;
const fetchMock = mock.method(globalThis, "fetch", async () => resendAnswer());
const logs: string[] = [];
mock.method(console, "warn", (line: string) => logs.push(line));
mock.method(console, "error", (line: string) => logs.push(line));

beforeEach(() => {
  process.env.RESEND_API_KEY = "re_test";
  process.env.CONTACT_FORM_TO = "a@x.ua";
  resendAnswer = () => new Response("{}");
  fetchMock.mock.resetCalls();
  logs.length = 0;
});

function submit(values: Record<string, string> = {}) {
  const data = new FormData();
  const all = { ...person, page: "/uk/contacts", locale: "uk", [ELAPSED_FIELD]: "9000", ...values };
  for (const [key, value] of Object.entries(all)) data.set(key, value);
  return submitContact(initialContactState, data);
}

const sentMails = () => fetchMock.mock.callCount();

/** The only log line, checked to hold nothing the visitor typed. */
function logLine() {
  assert.equal(logs.length, 1);
  for (const value of Object.values(person)) assert.ok(!logs[0].includes(value), logs[0]);
  assert.ok(!logs[0].includes("\n"));
  return JSON.parse(logs[0]);
}

test("an enquiry is sent and leaves no log line", async () => {
  assert.deepEqual(await submit(), { status: "sent" });
  assert.equal(sentMails(), 1);
  assert.equal(logs.length, 0);
});

test("a plain POST without JavaScript has no time field and is sent", async () => {
  assert.deepEqual(await submit({ [ELAPSED_FIELD]: "" }), { status: "sent" });
  assert.equal(sentMails(), 1);
});

test("a filled honeypot is told 'sent', sends nothing and is logged", async () => {
  assert.deepEqual(await submit({ [HONEYPOT_FIELD]: "http://spam" }), { status: "sent" });
  assert.equal(sentMails(), 0);
  assert.deepEqual(logLine(), {
    event: "contact_form",
    outcome: "not_delivered",
    reason: "honeypot",
    page: "/uk/contacts",
    locale: "uk",
  });
});

test("a submission that is too fast is told the truth and keeps its text", async () => {
  assert.deepEqual(await submit({ [ELAPSED_FIELD]: "300" }), { status: "failed", values: person });
  assert.equal(sentMails(), 0);
  assert.equal(logLine().reason, "too-fast");
});

test("wrong fields are returned with their problems and the typed text", async () => {
  const message = "я".repeat(4001);
  assert.deepEqual(await submit({ phone: "12", message }), {
    status: "invalid",
    errors: { phone: "format", message: "too-long" },
    values: { ...person, phone: "12", message },
  });
  assert.equal(sentMails(), 0);
  assert.deepEqual(logLine().fields, { phone: "format", message: "too-long" });
});

test("a refusal by Resend is 'failed' for the visitor and named in the log", async () => {
  resendAnswer = () => Response.json({ name: "daily_quota_exceeded", message: "for olena@lab.example" }, { status: 429 });
  assert.deepEqual(await submit(), { status: "failed", values: person });
  const { reason, httpStatus, attempts } = logLine();
  assert.deepEqual({ reason, httpStatus, attempts }, { reason: "daily_quota_exceeded", httpStatus: 429, attempts: 1 });
});

test("without the recipient the form says it is not configured", async () => {
  delete process.env.CONTACT_FORM_TO;
  assert.deepEqual(await submit(), { status: "unconfigured", values: person });
  assert.equal(sentMails(), 0);
  assert.equal(logLine().reason, "no_CONTACT_FORM_TO");
});
