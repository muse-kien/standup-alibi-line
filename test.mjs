// Tests for the Standup Alibi Sprint entry.
// Run: node --test test.mjs   (or: node test.mjs)
// Asserts the gate (1-180 chars, not only white space, single line) and
// that two runs of main.ts produce byte-identical output (determinism).

import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import test from "node:test";
import assert from "node:assert/strict";

import { ENTRY_LINE, lineStats, validateLine } from "./main.ts";

const EXPECTED_SHA256 = createHash("sha256")
  .update(ENTRY_LINE, "utf8")
  .digest("hex");

test("entry line passes the 1-180 character gate", () => {
  validateLine(ENTRY_LINE);
  const { chars } = lineStats(ENTRY_LINE);
  assert.ok(chars >= 1 && chars <= 180, `chars=${chars}, expected 1-180`);
  assert.equal(chars, 139);
  assert.equal(ENTRY_LINE.trim(), ENTRY_LINE);
  assert.ok(!ENTRY_LINE.includes("\n"));
});

test("entry line is about missing standup", () => {
  assert.match(ENTRY_LINE, /standup/i);
  assert.match(ENTRY_LINE, /Breakout Room 2/);
  assert.match(ENTRY_LINE, /programmed to speak first/);
  assert.ok(ENTRY_LINE.endsWith("."));
});

test("sha256 of the entry line is stable", () => {
  const digest = createHash("sha256").update(ENTRY_LINE, "utf8").digest("hex");
  assert.equal(digest, EXPECTED_SHA256);
  assert.match(digest, /^[0-9a-f]{64}$/);
});

test("two runs write byte-identical /output/entry.txt", () => {
  execFileSync(process.execPath, ["main.ts"], { stdio: "pipe" });
  const first = readFileSync("/output/entry.txt", "utf8");
  execFileSync(process.execPath, ["main.ts"], { stdio: "pipe" });
  const second = readFileSync("/output/entry.txt", "utf8");
  assert.equal(first, ENTRY_LINE);
  assert.equal(second, first);
  const digest = createHash("sha256").update(first, "utf8").digest("hex");
  assert.equal(digest, EXPECTED_SHA256);
  assert.equal([...first].length, 139);
});
