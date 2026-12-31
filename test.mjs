import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { analyze } from "./engine.mjs";
import { meta } from "./config.mjs";
test("Example works with a Windows BOM and line endings", () => {
  const a = analyze(meta.example);
  assert.ok(a.rows.length);
  assert.deepEqual(
    analyze("\uFEFF" + meta.example.replaceAll("\n", "\r\n")),
    a,
  );
  assert.deepEqual(analyze(readFileSync("example." + meta.ext, "utf8")), a);
});
for (const [i, data] of [
  "",
  " ",
  "x".repeat(524289),
  "\0",
  ...[
    "route,departure\nRed,25:61:00",
    "route,departure\nA,10:00:00",
    "route,departure\nA,10:00:00\nA,10:00:00",
  ],
].entries())
  test("Reject invalid input " + i, () => assert.throws(() => analyze(data)));
for (const line of readFileSync("tests/cases.jsonl", "utf8")
  .trim()
  .split("\n")) {
  const { name, input, expect } = JSON.parse(line);
  test(name, () => {
    const report = analyze(input);
    assert.ok(report.rows.length > 0);
    assert.ok(
      Object.values(report.stats).every(
        (x) => typeof x === "string" || Number.isFinite(x),
      ),
    );
    for (const [key, value] of Object.entries(expect))
      assert.deepEqual(report[key], value);
  });
}
