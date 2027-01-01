import assert from "node:assert/strict";
import test from "node:test";

import { phoneDigits, telHref } from "./phone.ts";

test("a phone link keeps the plus and the digits only", () => {
  assert.equal(phoneDigits("+38 (067) 405-71-25"), "+380674057125");
  assert.equal(telHref("067 405 71 25"), "tel:0674057125");
});
