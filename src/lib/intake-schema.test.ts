import { test } from "node:test";
import assert from "node:assert/strict";
import { validateParsedIntake } from "./intake-schema";

const valid = {
  name: "Support assistant", requests: 40000, inputTokens: 1800, outputTokens: 300,
  task: "chat", quality: "balanced", cacheShare: 35, batchShare: 10, inferred: ["inputTokens"],
};

test("accepts a valid structured intake response", () => assert.equal(validateParsedIntake(valid), true));
test("rejects invalid percentages and malformed response shapes", () => {
  assert.equal(validateParsedIntake({ ...valid, cacheShare: 140 }), false);
  assert.equal(validateParsedIntake({ ...valid, requests: -1 }), false);
  assert.equal(validateParsedIntake(null), false);
});
