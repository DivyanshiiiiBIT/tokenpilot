# Automated tests

Run all tests with `npm test` (`tsx --test src/lib/*.test.ts`).

## `src/lib/cost-engine.test.ts`
The current suite contains 11 test cases covering deterministic cost arithmetic, model recommendation/quality constraints, cache read/write cost, batch discount calculations, invalid input handling, and savings calculations. Review the test names in that file for exact assertions. Confirm that the lever interaction test demonstrates no double-counting before submission.

## `src/lib/intake-schema.test.ts`
- Accepts a schema-valid parsed workload.
- Rejects invalid percentages, negative request counts, and malformed response shapes.

The API route also validates OpenAI's JSON output with `validateParsedIntake` before returning it to the browser. Run `npm test` and verify the reported count; do not claim a test passed unless the command confirms it.
