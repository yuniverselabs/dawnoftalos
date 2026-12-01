import { strict as assert } from "node:assert";
import test from "node:test";
import { isDue, periodStart } from "./generationSchedule";

test("glossary weeks begin Monday and a missed week becomes due again", () => {
  assert.equal(periodStart("glossary", "2026-11-17"), "2026-11-16");
  assert.equal(periodStart("glossary", "2026-11-22"), "2026-11-16");
  assert.equal(isDue("glossary", "2026-11-22", ["2026-11-17"]), false);
  assert.equal(isDue("glossary", "2026-11-23", ["2026-11-17"]), true);
});

test("monthly tools and tutorials have distinct due dates", () => {
  assert.equal(isDue("tools", "2026-11-01", []), true);
  assert.equal(isDue("tools", "2026-11-17", ["2026-11-01"]), false);
  assert.equal(isDue("tutorial", "2026-12-14", []), false);
  assert.equal(isDue("tutorial", "2026-12-15", []), true);
});

test("news is due each day without a published entry", () => {
  assert.equal(isDue("news", "2026-11-17", ["2026-11-16"]), true);
  assert.equal(isDue("news", "2026-11-17", ["2026-11-17"]), false);
});
