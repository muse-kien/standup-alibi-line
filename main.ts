// Standup Alibi Sprint — entry line generator.
// Writes the entry line to /output/entry.txt with no trailing newline.
// Deterministic: no randomness, no wall-clock, fixed seeded content only.

import { mkdirSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";

export const ENTRY_LINE =
  "Sorry I missed the 9:15 standup. I got stuck in Breakout Room 2 with the meeting-notes bot, and neither of us is programmed to speak first.";

export function lineStats(line: string): {
  chars: number;
  bytes: number;
  sha256: string;
} {
  const chars = [...line].length;
  const bytes = Buffer.byteLength(line, "utf8");
  const sha256 = createHash("sha256").update(line, "utf8").digest("hex");
  return { chars, bytes, sha256 };
}

export function validateLine(line: string): void {
  const { chars } = lineStats(line);
  if (chars < 1 || chars > 180) {
    throw new Error(`entry line must be 1-180 characters, got ${chars}`);
  }
  if (line.trim() !== line) {
    throw new Error("entry line must not have leading or trailing whitespace");
  }
  if (line.includes("\n") || line.includes("\r")) {
    throw new Error("entry line must be a single line");
  }
}

function main(): void {
  validateLine(ENTRY_LINE);
  mkdirSync("/output", { recursive: true });
  writeFileSync("/output/entry.txt", ENTRY_LINE, "utf8");
  const { chars, bytes, sha256 } = lineStats(ENTRY_LINE);
  console.log(ENTRY_LINE);
  console.log(`chars: ${chars}`);
  console.log(`bytes: ${bytes}`);
  console.log(`sha256: ${sha256}`);
}

main();
