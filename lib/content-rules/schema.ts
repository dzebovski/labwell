/** Turns the errors of a zod schema into findings that name the field and say what to do. */
import type { z } from "zod";

import type { Finding } from "./types.ts";
import { childField, isRecord, quote } from "./walk.ts";

const typeNames: Readonly<Record<string, string>> = { string: "a text", number: "a number", boolean: "true or false", array: "a list", object: "an object { }" };

function valueAt(data: unknown, path: readonly PropertyKey[]): unknown {
  return path.reduce<unknown>((value, key) => (isRecord(value) || Array.isArray(value) ? (value as Record<PropertyKey, unknown>)[key] : undefined), data);
}

function explain(issue: z.core.$ZodIssue, data: unknown): { message: string; fix: string } {
  const value = valueAt(data, issue.path);
  if (issue.code === "unrecognized_keys") {
    return { message: `unknown field: ${issue.keys.join(", ")}`, fix: "Correct the spelling or remove it. The other language has the right names." };
  }
  if (value === undefined && issue.code !== "custom") {
    return { message: "the field is missing", fix: "Add it. The other language, or a page of the same kind, shows what it holds." };
  }
  if (issue.code === "too_small" && typeof value === "string") return { message: "the text is empty", fix: "Write the text, or remove the field if it is optional." };
  if (issue.code === "too_small" && Array.isArray(value)) return { message: `the list has ${value.length} items, at least ${issue.minimum} needed`, fix: 'Add items, or hide the block with "show": false.' };
  if (issue.code === "too_big" && Array.isArray(value)) return { message: `the list has ${value.length} items, at most ${issue.maximum} allowed`, fix: "Remove the extra items." };
  if (issue.code === "invalid_type") return { message: `the value must be ${typeNames[issue.expected] ?? issue.expected}`, fix: "Use the same form as in the other language." };
  if (issue.code === "invalid_value") return { message: `${quote(String(value))} is not allowed`, fix: `Use one of: ${issue.values.map(String).join(", ")}.` };
  return { message: issue.message, fix: "Correct the value." };
}

export function checkSchema(file: string, data: unknown, schema: z.ZodType): Finding[] {
  const result = schema.safeParse(data);
  if (result.success) return [];
  return result.error.issues.map((issue) => ({
    rule: "schema",
    level: "error",
    file,
    field: issue.path.reduce<string>((field, key) => childField(field, typeof key === "number" ? key : String(key)), ""),
    ...explain(issue, data),
  }));
}
